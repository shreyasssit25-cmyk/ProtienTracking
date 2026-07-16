import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/api';

const FoodEntry = () => {
  const [formData, setFormData] = useState({
    breakfast: '',
    lunch: '',
    dinner: '',
    snacks: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [proteinInfo, setProteinInfo] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dateParam = searchParams.get('date') || new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchTodayFood();
  }, [dateParam]);

  const fetchTodayFood = async () => {
    try {
      const response = await api.get(`/api/food/today?date=${dateParam}`);
      if (response.data.success) {
        const food = response.data.data.food;
        setFormData({
          breakfast: food.breakfast || '',
          lunch: food.lunch || '',
          dinner: food.dinner || '',
          snacks: food.snacks || '',
        });
        setProteinInfo(response.data.data.proteinTracking);
      }
    } catch (err) {
      console.error('Failed to fetch today\'s food:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.post('/api/food', { ...formData, date: dateParam });

      if (response.data.success) {
        setSuccess('Food entry saved successfully!');
        setProteinInfo(response.data.data.proteinTracking);
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save food entry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 bg-gray-50 flex flex-col justify-center">
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              🍽️ Add Meals for {dateParam}
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Enter your meals and we'll calculate the protein content
            </p>
          </div>
          <button
            onClick={() => navigate(`/dashboard`)}
            className="text-cyan-600 hover:text-cyan-800 font-medium text-sm flex items-center"
          >
            ← Back to Dashboard
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-6">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="breakfast" className="block text-sm font-medium text-gray-700 mb-1">
                  Breakfast
                </label>
                <textarea
                  id="breakfast"
                  name="breakfast"
                  rows="2"
                  className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-indigo-500 transition-shadow resize-none"
                  placeholder="e.g., 2 eggs, 100g chicken..."
                  value={formData.breakfast}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="lunch" className="block text-sm font-medium text-gray-700 mb-1">
                  Lunch
                </label>
                <textarea
                  id="lunch"
                  name="lunch"
                  rows="2"
                  className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-indigo-500 transition-shadow resize-none"
                  placeholder="e.g., 150g salmon, 200g brown rice..."
                  value={formData.lunch}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="dinner" className="block text-sm font-medium text-gray-700 mb-1">
                  Dinner
                </label>
                <textarea
                  id="dinner"
                  name="dinner"
                  rows="2"
                  className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-indigo-500 transition-shadow resize-none"
                  placeholder="e.g., 200g beef, 100g pasta..."
                  value={formData.dinner}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="snacks" className="block text-sm font-medium text-gray-700 mb-1">
                  Snacks (Optional)
                </label>
                <textarea
                  id="snacks"
                  name="snacks"
                  rows="2"
                  className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-indigo-500 transition-shadow resize-none"
                  placeholder="e.g., 50g almonds, protein shake"
                  value={formData.snacks}
                  onChange={handleChange}
                />
              </div>
            </div>

            {proteinInfo && (
              <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-cyan-900 mb-2">Protein Summary</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-cyan-600">Required</div>
                    <div className="font-bold text-lg">{proteinInfo.requiredProtein}g</div>
                  </div>
                  <div>
                    <div className="text-green-600">Consumed</div>
                    <div className="font-bold text-lg">{proteinInfo.consumedProtein}g</div>
                  </div>
                  <div>
                    <div className="text-orange-600">Remaining</div>
                    <div className="font-bold text-lg">
                      {proteinInfo.remainingProtein > 0 ? `${proteinInfo.remainingProtein}g` : 'Done!'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => navigate(`/dashboard`)}
                className="px-6 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-600 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? 'Saving...' : 'Save Meals'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FoodEntry;



