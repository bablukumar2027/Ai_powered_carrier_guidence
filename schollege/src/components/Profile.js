import React, { useState, useEffect } from 'react';
import './Profile.css';

const Profile = ({ user, onClose, onUpdate }) => {
    const [formData, setFormData] = useState({
        institutionId: '',
        institutionName: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        principalName: '',
        principalContact: '',
        adminEmail: '',
        adminPassword: '',
        classes: {
            primary: false,
            middle: false,
            secondary: false,
            higherSecondary: false
        },
        degrees: [],
        userType: ''
    });
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    const degreeOptions = [
        'BA', 'BSc', 'BCom', 'BBA', 'BCA', 'BE', 'B.Tech', 
        'MA', 'MSc', 'MCom', 'MBA', 'MCA', 'ME', 'M.Tech', 'PhD'
    ];

    useEffect(() => {
        if (user) {
            setFormData({
                institutionId: user.institutionId || '',
                institutionName: user.institutionName || '',
                address: user.address || '',
                city: user.city || '',
                state: user.state || '',
                pincode: user.pincode || '',
                principalName: user.principalName || '',
                principalContact: user.principalContact || '',
                adminEmail: user.adminEmail || user.email || '',
                adminPassword: '',
                classes: user.classes || {
                    primary: false,
                    middle: false,
                    secondary: false,
                    higherSecondary: false
                },
                degrees: user.degrees || [],
                userType: user.userType || ''
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        if (type === 'checkbox') {
            if (name.startsWith('class_')) {
                const className = name.replace('class_', '');
                setFormData({
                    ...formData,
                    classes: {
                        ...formData.classes,
                        [className]: checked
                    }
                });
            } else if (name === 'degree') {
                if (checked) {
                    setFormData({
                        ...formData,
                        degrees: [...formData.degrees, value]
                    });
                } else {
                    setFormData({
                        ...formData,
                        degrees: formData.degrees.filter(d => d !== value)
                    });
                }
            }
        } else {
            setFormData({
                ...formData,
                [name]: value
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);

        const token = localStorage.getItem('token');
        const { 
            institutionId, 
            institutionName, 
            address, 
            city, 
            state, 
            pincode, 
            principalName, 
            principalContact, 
            adminEmail,
            adminPassword,
            classes,
            degrees,
            userType
        } = formData;

        try {
            const response = await fetch('http://localhost:8000/api/institution/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ 
                    institutionId, 
                    institutionName, 
                    address, 
                    city, 
                    state, 
                    pincode, 
                    principalName, 
                    principalContact, 
                    adminEmail,
                    adminPassword,
                    classes,
                    degrees,
                    userType
                })
            });

            if (response.ok) {
                const updatedUser = await response.json();
                onUpdate(updatedUser);
                setMessage('Profile updated successfully!');
                setTimeout(() => {
                    onClose();
                }, 1500);
            } else {
                const data = await response.json();
                setMessage(data.message || 'Error updating profile');
                setIsError(true);
            }
        } catch (error) {
            setMessage('Server error. Please try again.');
            setIsError(true);
        }
    };

    return (
        <div className="modal">
            <div className="modalContent">
                <button className="close" onClick={onClose}>&times;</button>
                <h2 className="profileTitle">Institution Profile</h2>
                <form onSubmit={handleSubmit} className="profileForm">
                    <div className="formGroup">
                        <label htmlFor="institutionId">Institution ID</label>
                        <input
                            type="text"
                            id="institutionId"
                            name="institutionId"
                            value={formData.institutionId}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="formGroup">
                        <label htmlFor="institutionName">Institution Name</label>
                        <input
                            type="text"
                            id="institutionName"
                            name="institutionName"
                            value={formData.institutionName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="formGroup">
                        <label htmlFor="address">Address</label>
                        <input
                            type="text"
                            id="address"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="formRow">
                        <div className="formGroup">
                            <label htmlFor="city">City</label>
                            <input
                                type="text"
                                id="city"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="formGroup">
                            <label htmlFor="state">State</label>
                            <input
                                type="text"
                                id="state"
                                name="state"
                                value={formData.state}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="formGroup">
                            <label htmlFor="pincode">Pincode</label>
                            <input
                                type="text"
                                id="pincode"
                                name="pincode"
                                value={formData.pincode}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="formGroup">
                        <label htmlFor="principalName">Principal Name</label>
                        <input
                            type="text"
                            id="principalName"
                            name="principalName"
                            value={formData.principalName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="formGroup">
                        <label htmlFor="principalContact">Principal Contact Number</label>
                        <input
                            type="tel"
                            id="principalContact"
                            name="principalContact"
                            value={formData.principalContact}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="formGroup">
                        <label htmlFor="adminEmail">Admin Email</label>
                        <input
                            type="email"
                            id="adminEmail"
                            name="adminEmail"
                            value={formData.adminEmail}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="formGroup">
                        <label htmlFor="adminPassword">Admin Password (Leave blank to keep current)</label>
                        <input
                            type="password"
                            id="adminPassword"
                            name="adminPassword"
                            value={formData.adminPassword}
                            onChange={handleChange}
                            placeholder="Enter new password to change"
                        />
                    </div>

                    {formData.userType === 'school' && (
                        <div className="formGroup">
                            <label>Classes Offered</label>
                            <div className="checkboxGroup">
                                <label className="checkboxLabel">
                                    <input
                                        type="checkbox"
                                        name="class_primary"
                                        checked={formData.classes.primary}
                                        onChange={handleChange}
                                    />
                                    Primary
                                </label>
                                <label className="checkboxLabel">
                                    <input
                                        type="checkbox"
                                        name="class_middle"
                                        checked={formData.classes.middle}
                                        onChange={handleChange}
                                    />
                                    Middle (6-8)
                                </label>
                                <label className="checkboxLabel">
                                    <input
                                        type="checkbox"
                                        name="class_secondary"
                                        checked={formData.classes.secondary}
                                        onChange={handleChange}
                                    />
                                    Secondary (9-10)
                                </label>
                                <label className="checkboxLabel">
                                    <input
                                        type="checkbox"
                                        name="class_higherSecondary"
                                        checked={formData.classes.higherSecondary}
                                        onChange={handleChange}
                                    />
                                    Higher Secondary (11-12)
                                </label>
                            </div>
                        </div>
                    )}

                    {formData.userType === 'college' && (
                        <div className="formGroup">
                            <label>Degrees Offered</label>
                            <div className="checkboxGroup">
                                {degreeOptions.map(degree => (
                                    <label key={degree} className="checkboxLabel">
                                        <input
                                            type="checkbox"
                                            name="degree"
                                            value={degree}
                                            checked={formData.degrees.includes(degree)}
                                            onChange={handleChange}
                                        />
                                        {degree}
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                    <button type="submit" className="updateBtn">Update Profile</button>
                    {message && (
                        <div className={isError ? "errorMessage" : "successMessage"}>
                            {message}
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default Profile;