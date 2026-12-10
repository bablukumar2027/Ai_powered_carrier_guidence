// API endpoint for students to check their registration status
import StudentRequest from "../Models/StudentRequest.js";
import User from "../Models/User.js";
import jwt from "jsonwebtoken";

export const checkRegistrationStatus = async (req, res) => {
  try {
    const { email, aadharAbcId, uniqueId } = req.query;
    
    if (!email && !aadharAbcId && !uniqueId) {
      return res.status(400).json({
        success: false,
        message: "Please provide email, Aadhaar number, or Unique ID to check status"
      });
    }

    let searchQuery = {};
    if (email) searchQuery.email = email.toLowerCase();
    if (aadharAbcId) searchQuery.aadharAbcId = aadharAbcId.toUpperCase();
    if (uniqueId) searchQuery.uniqueId = uniqueId.toUpperCase();

    // Find all requests for this student
    const requests = await StudentRequest.find(searchQuery)
      .sort({ createdAt: -1 })
      .select('-password');

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No registration requests found"
      });
    }

    // Check if student has an approved user account
    const userAccount = await User.findOne({
      $or: [
        { email: email?.toLowerCase() },
        { aadharAbcId: aadharAbcId?.toUpperCase() },
        { uniqueId: uniqueId?.toUpperCase() }
      ]
    }).select('-password');

    const response = {
      success: true,
      requests: requests.map(req => ({
        id: req._id,
        name: req.name,
        email: req.email,
        institutionName: req.institutionName,
        institutionType: req.institutionType,
        status: req.status,
        rejectionReason: req.rejectionReason,
        canReRegister: req.canReRegister,
        reRegistrationAttempts: req.reRegistrationAttempts,
        createdAt: req.createdAt,
        processedAt: req.processedAt
      })),
      hasActiveAccount: !!userAccount,
      userAccount: userAccount ? {
        uniqueId: userAccount.uniqueId,
        name: userAccount.name,
        institutionName: userAccount.institutionName,
        currentSession: userAccount.getCurrentSession?.() || 'N/A'
      } : null,
      summary: {
        totalRequests: requests.length,
        pendingRequests: requests.filter(r => r.status === 'pending').length,
        approvedRequests: requests.filter(r => r.status === 'approved').length,
        rejectedRequests: requests.filter(r => r.status === 'rejected').length,
        canReRegister: requests.some(r => r.status === 'rejected' && r.canReRegister)
      }
    };

    res.status(200).json(response);
    
  } catch (error) {
    console.error('Error checking registration status:', error);
    res.status(500).json({
      success: false,
      message: "Server error checking registration status",
      error: error.message
    });
  }
};