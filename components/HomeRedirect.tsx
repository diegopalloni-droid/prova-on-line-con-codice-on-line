import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const HomeRedirect: React.FC = () => {
    const { user, isAuthenticated } = useAuth();

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    switch (user.role) {
        case UserRole.Manager:
            return <Navigate to="/responsabile" replace />;
        case UserRole.Warehouse:
            return <Navigate to="/magazzino" replace />;
        case UserRole.Sales:
            return <Navigate to="/vendite" replace />;
        default:
            return <Navigate to="/login" replace />;
    }
};

export default HomeRedirect;