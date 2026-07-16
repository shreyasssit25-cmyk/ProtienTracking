const PDFDocument = require('pdfkit');

/**
 * Generate a PDF document stream/buffer containing meal and protein data
 * @param {Object} data - Information to render
 * @param {Object} data.food - The user's food entry for the day
 * @param {Object} data.proteinTracking - Protein stats
 * @param {String} data.date - The date of the report
 * @returns {Promise<Buffer>} - Resolves with the PDF Buffer
 */
const generateMealReportPDF = (data) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfdata = Buffer.concat(buffers);
                resolve(pdfdata);
            });

            // Colors 
            const brandColor = '#0891b2'; // Cyan-600
            const secondaryColor = '#7c3aed'; // Violet-600
            const textColor = '#334155'; // Slate-700
            const lightColor = '#94a3b8'; // Slate-400

            // Header
            doc.fontSize(28).fillColor(brandColor).text('Nuricheck', { align: 'center' });
            doc.fontSize(14).fillColor(secondaryColor).text('Daily Protein & Meal Report', { align: 'center' });
            doc.moveDown(2);

            // Date Header
            const dateStr = new Date(data.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            doc.fontSize(12).fillColor(lightColor).text(`Date: ${dateStr}`, { align: 'right' });
            doc.moveDown(1);

            // --- Protein Summary Section ---
            doc.fontSize(18).fillColor(textColor).text('Protein Tracker', { underline: true });
            doc.moveDown(0.5);

            const { requiredProtein, consumedProtein, remainingProtein } = data.proteinTracking;

            // Box for protein
            doc.rect(50, doc.y, 500, 80).fillOpacity(0.05).fillAndStroke(brandColor, brandColor);
            doc.fillOpacity(1);

            doc.fontSize(12).fillColor(textColor);
            doc.text(`Daily Requirement: ${requiredProtein}g`, 70, doc.y - 65);
            doc.text(`Consumed Today:    ${consumedProtein}g`, 70, doc.y + 10);

            if (remainingProtein > 0) {
                doc.fillColor('#f97316').text(`Remaining:         ${remainingProtein}g`, 70, doc.y + 10);
            } else {
                doc.fillColor('#10b981').text(`Remaining:         Goal Achieved! \u2713`, 70, doc.y + 10);
            }
            // Move cursor past the box
            doc.x = 50;
            doc.y += 30;

            doc.moveDown(2);

            // --- Meals Section ---
            doc.fontSize(18).fillColor(textColor).text('Meals Logged', { underline: true });
            doc.moveDown(1);

            const { breakfast, lunch, dinner, snacks } = data.food;

            const drawMeal = (title, content, emoji) => {
                doc.fontSize(14).fillColor(brandColor).text(`${emoji} ${title}`);
                doc.moveDown(0.2);
                doc.fontSize(12).fillColor(textColor).text(content || 'No items logged.', {
                    indent: 15,
                    align: 'justify',
                    width: 470
                });
                doc.moveDown(1);
            };

            drawMeal('Breakfast', breakfast, '🌅');
            drawMeal('Lunch', lunch, '☀️');
            drawMeal('Dinner', dinner, '🌙');
            drawMeal('Snacks', snacks, '🍎');

            doc.moveDown(2);

            // Footer
            const pageHeight = doc.page.height;
            doc.fontSize(10).fillColor(lightColor).text(
                'Generated automatically by Nuricheck. Keep tracking for a healthier lifestyle!',
                50,
                pageHeight - 50,
                { align: 'center', width: 500 }
            );

            // Finalize PDF file
            doc.end();
        } catch (err) {
            console.error('Error generating PDF:', err);
            reject(err);
        }
    });
};

module.exports = {
    generateMealReportPDF
};
