const Client = require('../models/Client');
const Document = require('../models/Document');
const path = require('path');
const fs = require('fs');

// @desc    Get client's own profile
// @route   GET /api/client/profile
// @access  Private (Client)
const getProfile = async (req, res) => {
  try {
    // req.user is set by auth middleware
    const client = await Client.findById(req.user._id)
      .select('-password')
      .populate('createdBy', 'username email');

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    res.json({
      success: true,
      data: {
        clientId: client.clientId,
        name: client.name,
        email: client.email,
        phone: client.phone,
        projectName: client.projectName,
        status: client.status,
        createdAt: client.createdAt,
        updatedAt: client.updatedAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// @desc    Get client's own documents
// @route   GET /api/client/documents
// @access  Private (Client)
const getMyDocuments = async (req, res) => {
  try {
    // Get all documents for this client
    const documents = await Document.find({ clientId: req.user._id })
      .select('documentType fileName fileSize uploadedAt isAvailable')
      .sort({ uploadedAt: -1 });

    // Define all document types
    const allDocumentTypes = ['Approval Letter', 'NOC', 'Invoice', 'Security Deposit'];

    // Create response with status for each document type
    const documentStatus = allDocumentTypes.map(type => {
      const doc = documents.find(d => d.documentType === type);
      
      return {
        documentType: type,
        isUploaded: !!doc,
        canDownload: doc ? doc.isAvailable : false,
        document: doc ? {
          id: doc._id,
          fileName: doc.fileName,
          fileSize: doc.fileSize,
          uploadedAt: doc.uploadedAt
        } : null
      };
    });

    res.json({
      success: true,
      data: documentStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching documents',
      error: error.message
    });
  }
};

// @desc    Download document
// @route   GET /api/client/documents/download/:id
// @access  Private (Client)
const downloadDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Verify this document belongs to the logged-in client
    if (document.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This document does not belong to you.'
      });
    }

    // Check if document is available
    if (!document.isAvailable) {
      return res.status(403).json({
        success: false,
        message: 'This document is currently not available for download.'
      });
    }

    // Check if file exists
    if (!fs.existsSync(document.filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    // Set headers for file download
    res.setHeader('Content-Type', document.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${document.fileName}"`);

    // Stream file to response
    const fileStream = fs.createReadStream(document.filePath);
    fileStream.pipe(res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error downloading document',
      error: error.message
    });
  }
};

module.exports = {
  getProfile,
  getMyDocuments,
  downloadDocument
};