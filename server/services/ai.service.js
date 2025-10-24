const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the Generative AI model
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Categorizes a food item as 'Perishable' or 'Non-Perishable' using the Gemini API.
 * @param {string} itemName - The name of the food item (e.g., "Fresh Milk", "Canned Beans").
 * @returns {Promise<string>} - A promise that resolves to either 'Perishable' or 'Non-Perishable'.
 */
const categorizeFood = async (itemName) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const prompt = `Categorize the food item "${itemName}" as either "Perishable" or "Non-Perishable". Provide only one word as the answer.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    // Clean up the response to ensure it's one of the two expected values
    if (text.toLowerCase().includes('perishable')) {
      return 'Perishable';
    } else {
      return 'Non-Perishable';
    }
  } catch (error) {
    console.error('Error in AI categorization:', error);
    // As a fallback, classify unknown items as Non-Perishable to be safe.
    return 'Non-Perishable';
  }
};

module.exports = { categorizeFood };