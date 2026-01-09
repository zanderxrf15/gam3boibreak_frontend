import React from 'react';
import PropTypes from 'prop-types';
import { BookIcon, BrainIcon, HeartIcon } from './icons';

// add onClick to props
const ModuleCard = ({ title, description, icon, onClick }) => {
    const renderIcon = () => {
        switch (icon) {
            case 'book': return <BookIcon />;
            case 'brain': return <BrainIcon />;
            case 'heart': return <HeartIcon />;
            default: return <BookIcon />;
        }
    };
    return (
        <button
            type="button"
            onClick={onClick}
            className="bg-black bg-opacity-70 border-2 border-[#00C2FF] rounded-lg p-6 flex flex-col items-center text-center text-input-glow transition-all duration-300 hover:shadow-[0_0_20px_#00FFFF] cursor-pointer"
        >
            <div className="text-[#00FFFF] mb-4">
                {renderIcon()}
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
            <p className="text-lg text-gray-300">{description}</p>
        </button>
    );
};

ModuleCard.propTypes = {
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    icon: PropTypes.oneOf(['book', 'brain', 'heart']),
    onClick: PropTypes.func,
};

export default ModuleCard;