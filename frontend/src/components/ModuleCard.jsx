import React from 'react';
import { BookIcon, BrainIcon, HeartIcon } from './icons';

// --- New Self-Help Module Components ---
const ModuleCard = ({ title, description, icon }) => {
    const renderIcon = () => {
        switch (icon) {
            case 'book': return <BookIcon />;
            case 'brain': return <BrainIcon />;
            case 'heart': return <HeartIcon />;
            default: return <BookIcon />;
        }
    };
    return (
        <div className="bg-black bg-opacity-70 border-2 border-[#00C2FF] rounded-lg p-6 flex flex-col items-center text-center text-input-glow transition-all duration-300 hover:shadow-[0_0_20px_#00FFFF]">
            <div className="text-[#00FFFF] mb-4">
                {renderIcon()}
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
            <p className="text-lg text-gray-300">{description}</p>
        </div>
    );
};

export default ModuleCard;