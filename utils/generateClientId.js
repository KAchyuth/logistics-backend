const Client = require('../models/Client');

/**
 * Generate unique Client ID
 * Format: CL001, CL002, CL003, etc.
 * @returns {Promise<string>} Generated client ID
 */
const generateClientId = async () => {
  try {
    // Find the last client (sorted by clientId descending)
    const lastClient = await Client.findOne()
      .sort({ clientId: -1 })
      .select('clientId');

    if (!lastClient) {
      // First client
      return 'CL001';
    }

    // Extract number from last client ID
    // Example: "CL005" -> 5
    const lastNumber = parseInt(lastClient.clientId.substring(2));
    
    // Increment and pad with zeros
    // Example: 5 -> 6 -> "006" -> "CL006"
    const newNumber = lastNumber + 1;
    const paddedNumber = String(newNumber).padStart(3, '0');
    
    return `CL${paddedNumber}`;
  } catch (error) {
    throw new Error('Error generating client ID');
  }
};

module.exports = generateClientId;