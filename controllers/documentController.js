const Document = require('../models/Document');
const Client = require('../models/Client');
const path = require('path');
const fs = require('fs');

// @desc    Upload document for client
// @route   POST /api/admin/documents/upload
// @access  Private (Admin)
const uploadDocument = async (req, res) => {
  try {
    const { clientId, documentType } = req.body;

    // Validation
    if (!clientId || !documentType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide clientId and documentType'
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    // Verify client exists
    const client = await Client.findById(clientId);
    if (!client) {
      // Delete uploaded file if client doesn't exist
      fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Check if document already exists for this client and type
    const existingDocument = await Document.findOne({ clientId, documentType });

    if (existingDocument) {
      // Delete old file
      if (fs.existsSync(existingDocument.filePath)) {
        fs.unlinkSync(existingDocument.filePath);
      }
      
      // Update existing document
      existingDocument.fileName = req.file.originalname;
      existingDocument.filePath = req.file.path;
      existingDocument.fileSize = req.file.size;
      existingDocument.mimeType = req.file.mimetype;
      existingDocument.uploadedBy = req.user._id;
      existingDocument.uploadedAt = Date.now();
      
      await existingDocument.save();

      return res.json({
        success: true,
        message: 'Document updated successfully',
        data: existingDocument
      });
    }

    // Create new document record
    const document = await Document.create({
      clientId,
      documentType,
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (error) {
    // Delete uploaded file if error occurs
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: 'Error uploading document',
      error: error.message
    });
  }
};

// @desc    Get all documents for a client
// @route   GET /api/admin/documents/client/:clientId
// @access  Private (Admin)
const getClientDocuments = async (req, res) => {
  try {
    const { clientId } = req.params;

    // Verify client exists
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Get all documents for this client
    const documents = await Document.find({ clientId })
      .populate('uploadedBy', 'username email')
      .sort({ uploadedAt: -1 });

    // Define all document types
    const allDocumentTypes = ['Approval Letter', 'NOC', 'Invoice', 'Security Deposit'];

    // Create response with status for each document type
    const documentStatus = allDocumentTypes.map(type => {
      const doc = documents.find(d => d.documentType === type);
      
      return {
        documentType: type,
        isUploaded: !!doc,
        document: doc || null
      };
    });

    res.json({
      success: true,
      clientInfo: {
        clientId: client.clientId,
        name: client.name,
        email: client.email
      },
      documents: documentStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching documents',
      error: error.message
    });
  }
};

// @desc    Delete document
// @route   DELETE /api/admin/documents/:id
// @access  Private (Admin)
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Delete file from filesystem
    if (fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    // Delete document record from database
    await document.deleteOne();

    res.json({
      success: true,
      message: 'Document deleted successfully',
      data: {
        documentType: document.documentType,
        fileName: document.fileName
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting document',
      error: error.message
    });
  }
};

module.exports = {
  uploadDocument,
  getClientDocuments,
  deleteDocument
};