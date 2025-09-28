const express = require('express');
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');
const User = require('../models/User');

const router = express.Router();

// Get all sellers (admin only)
router.get('/sellers', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const sellers = await User.getAllSellers();
        
        res.json({
            success: true,
            data: { sellers }
        });
    } catch (error) {
        console.error('Get sellers error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sellers',
            error: error.message
        });
    }
});

// Approve/revoke seller (admin only)
router.put('/:id/approve', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { approved } = req.body;
        
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        if (user.role !== 'seller') {
            return res.status(400).json({
                success: false,
                message: 'User is not a seller'
            });
        }
        
        const updatedUser = await user.updateApproval(approved);
        
        res.json({
            success: true,
            message: `Seller ${approved ? 'approved' : 'revoked'} successfully`,
            data: { user: updatedUser.toJSON() }
        });
    } catch (error) {
        console.error('Approve seller error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update seller approval',
            error: error.message
        });
    }
});

module.exports = router;

