const Food = require('../models/Food');
const Profile = require('../models/Profile');
const { extractProteinFromFood } = require('../utils/proteinDataset');
const { generateMealReportPDF } = require('../utils/pdfService');

/**
 * Add or update food intake for today
 */
exports.addFood = async (req, res) => {
  try {
    const { breakfast, lunch, dinner, snacks, date } = req.body;
    const userId = req.user._id;

    // Get target date (start of day)
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    // Calculate protein from all meals
    const breakfastProtein = extractProteinFromFood(breakfast || '');
    const lunchProtein = extractProteinFromFood(lunch || '');
    const dinnerProtein = extractProteinFromFood(dinner || '');
    const snacksProtein = extractProteinFromFood(snacks || '');

    const totalProteinConsumed = breakfastProtein + lunchProtein + dinnerProtein + snacksProtein;

    // Find or create today's food entry
    let foodEntry = await Food.findOne({
      userId,
      date: {
        $gte: targetDate,
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (foodEntry) {
      // Update existing entry
      foodEntry.breakfast = breakfast || foodEntry.breakfast;
      foodEntry.lunch = lunch || foodEntry.lunch;
      foodEntry.dinner = dinner || foodEntry.dinner;
      foodEntry.snacks = snacks || foodEntry.snacks;
      foodEntry.proteinConsumed = totalProteinConsumed;
      await foodEntry.save();
    } else {
      // Create new entry
      foodEntry = await Food.create({
        userId,
        date: targetDate,
        breakfast: breakfast || '',
        lunch: lunch || '',
        dinner: dinner || '',
        snacks: snacks || '',
        proteinConsumed: totalProteinConsumed
      });
    }

    // Get user profile for protein requirement
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(200).json({
        success: true,
        message: 'Food entry saved successfully',
        data: {
          food: {
            breakfast: foodEntry.breakfast,
            lunch: foodEntry.lunch,
            dinner: foodEntry.dinner,
            snacks: foodEntry.snacks,
            proteinConsumed: foodEntry.proteinConsumed
          },
          note: 'Profile not found. Please create your profile to see protein tracking.'
        }
      });
    }

    const requiredProtein = profile.proteinRequirement;
    const remainingProtein = requiredProtein - totalProteinConsumed;

    res.status(200).json({
      success: true,
      message: 'Food entry saved successfully.',
      data: {
        food: {
          breakfast: foodEntry.breakfast,
          lunch: foodEntry.lunch,
          dinner: foodEntry.dinner,
          snacks: foodEntry.snacks,
          proteinConsumed: foodEntry.proteinConsumed
        },
        proteinTracking: {
          requiredProtein,
          consumedProtein: totalProteinConsumed,
          remainingProtein: remainingProtein > 0 ? remainingProtein : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to save food entry',
      error: error.message
    });
  }
};

/**
 * Get today's food intake
 */
exports.getTodayFood = async (req, res) => {
  try {
    const userId = req.user._id;
    const { date } = req.query;

    // Get target date (start of day)
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const foodEntry = await Food.findOne({
      userId,
      date: {
        $gte: targetDate,
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    // Get user profile
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(200).json({
        success: true,
        data: {
          food: foodEntry || null,
          proteinTracking: null,
          message: 'Profile not found. Please create your profile first.'
        }
      });
    }

    const requiredProtein = profile.proteinRequirement;
    const consumedProtein = foodEntry ? foodEntry.proteinConsumed : 0;
    const remainingProtein = requiredProtein - consumedProtein;

    res.status(200).json({
      success: true,
      data: {
        food: foodEntry || {
          breakfast: '',
          lunch: '',
          dinner: '',
          snacks: '',
          proteinConsumed: 0
        },
        proteinTracking: {
          requiredProtein,
          consumedProtein,
          remainingProtein: remainingProtein > 0 ? remainingProtein : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food entry',
      error: error.message
    });
  }
};

/**
 * Get meal history
 */
exports.getMealHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 7; // Default to last 7 days

    const foodEntries = await Food.find({ userId })
      .sort({ date: -1 })
      .limit(limit)
      .select('-__v');

    res.status(200).json({
      success: true,
      data: {
        history: foodEntries
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meal history',
      error: error.message
    });
  }
};

/**
 * Generate and download PDF report
 */
exports.downloadReport = async (req, res) => {
  try {
    const userId = req.user._id;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ success: false, message: 'Please provide a date' });
    }

    // Get target date (start of day)
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const foodEntry = await Food.findOne({
      userId,
      date: {
        $gte: targetDate,
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (!foodEntry) {
      return res.status(404).json({ success: false, message: 'No food logs found for this date' });
    }

    // Get user profile
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(400).json({ success: false, message: 'Profile not found. Please create your profile first.' });
    }

    const requiredProtein = profile.proteinRequirement;
    const consumedProtein = foodEntry.proteinConsumed;
    const remainingProtein = requiredProtein - consumedProtein;

    // Generate PDF summary
    const pdfBuffer = await generateMealReportPDF({
      date: date,
      food: {
        breakfast: foodEntry.breakfast,
        lunch: foodEntry.lunch,
        dinner: foodEntry.dinner,
        snacks: foodEntry.snacks
      },
      proteinTracking: {
        requiredProtein,
        consumedProtein,
        remainingProtein: remainingProtein > 0 ? remainingProtein : 0
      }
    });

    // Send PDF buffer as attachment
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Nuricheck_Report_${date}.pdf`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};



