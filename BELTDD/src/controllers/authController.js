const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.register = async (req, res) => {
    try {
        const { email, password, name, role } = req.body;

        let userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'Email này đã được sử dụng trên hệ thống!' });
        }

        const newUser = new User({
            email,
            password,
            role: role || 'user',
            profile: { name: name || 'Thành viên mới' }
        });

        const salt = await bcrypt.genSalt(10);
        newUser.password = await bcrypt.hash(password, salt);

        await newUser.save();
        res.status(201).json({ message: 'Đăng ký tài khoản thành công!' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi đăng ký', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user || !user.password) {
            return res.status(400).json({ message: 'Tài khoản hoặc mật khẩu không chính xác!' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Tài khoản hoặc mật khẩu không chính xác!' });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            role: user.role,
            user: { id: user._id, email: user.email, profile: user.profile }
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi đăng nhập', error: error.message });
    }
};

exports.googleLogin = async (req, res) => {
    try {
        const { email, name, googleId } = req.body;

        let user = await User.findOne({ $or: [{ googleId }, { email }] });

        if (!user) {
            user = new User({
                email,
                googleId,
                profile: { name: name || 'Google User' },
                role: 'user'
            });
            await user.save();
        } else if (!user.googleId) {
            user.googleId = googleId;
            await user.save();
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({ token, role: user.role, user: { id: user._id, email: user.email, profile: user.profile } });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi xử lý xác thực Google', error: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Không thể lấy thông tin hồ sơ', error: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { name, learningGoal, level } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

        if (name) user.profile.name = name;
        if (learningGoal) user.profile.learningGoal = learningGoal;
        if (level) user.profile.level = level;

        await user.save();
        res.json({ message: 'Cập nhật hồ sơ thành công!', profile: user.profile });
    } catch (error) {
        res.status(500).json({ message: 'Cập nhật thất bại', error: error.message });
    }
};

exports.getAdminDashboard = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'user' });
        res.json({
            message: "Chào mừng Admin đến với trang quản trị MinLish!",
            stats: { totalUsers }
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi lấy thông tin admin dashboard' });
    }
};