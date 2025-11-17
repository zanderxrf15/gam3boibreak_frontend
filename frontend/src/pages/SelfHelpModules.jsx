import React, { useState, useEffect, useMemo } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import ModuleCard from '../components/ModuleCard.jsx';
import { BriefcaseIcon, BookIcon, BrainIcon } from '../components/icons.jsx'; // Import tab icons

// TabButton Component for the new tabs
const TabButton = ({ title, icon, isActive, onClick }) => {
    const activeClasses = 'border-[#00FFFF] text-[#00FFFF] shadow-[0_0_15px_#00FFFF]';
    const inactiveClasses = 'border-gray-700 text-gray-400';

    return (
        <button 
            onClick={onClick}
            className={`flex-1 flex flex-col sm:flex-row items-center justify-center space-x-0 sm:space-x-2 p-4 border-b-4 font-bold uppercase tracking-wide transition-all duration-300 ${isActive ? activeClasses : inactiveClasses} hover:text-white`}
        >
            {icon}
            <span>{title}</span>
        </button>
    );
};

// Main Component
const SelfHelpModules = ({ setView, db, APP_ID }) => {
    const [allModules, setAllModules] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('work'); // 'work', 'academic', 'mentalHealth'

    useEffect(() => {
        if (!db) return;

        // Path to the public collection of modules
        const modulesPath = `artifacts/${APP_ID}/public/data/selfHelpModules`;
        const q = query(collection(db, modulesPath));

        // Use onSnapshot for real-time updates
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const modulesData = [];
            querySnapshot.forEach((doc) => {
                modulesData.push({ id: doc.id, ...doc.data() });
            });
            setAllModules(modulesData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching modules: ", error);
            setIsLoading(false);
        });

        return () => unsubscribe(); // Unsubscribe on component unmount
    }, [db, APP_ID]);

    // Use useMemo to filter modules only when allModules or activeTab changes
    // This is more efficient than filtering on every render
    const filteredModules = useMemo(() => {
        // This expects a 'category' field in your Firestore document
        // e.g., { category: 'work' }
        return allModules.filter(module => module.category === activeTab);
    }, [allModules, activeTab]);

    return (
        <div className="container max-w-4xl p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm flex flex-col space-y-8">
            
            {/* --- Header --- */}
            <div className="w-full flex justify-between items-center pb-4 border-b border-gray-700 border-opacity-50">
                <button 
                    onClick={() => setView('gameTracker')} // Go back to the main app
                    className="btn-glow px-4 py-2 bg-transparent border-2 border-red-500 rounded-lg text-white font-bold uppercase text-sm"
                >
                    Back
                </button>
                 <h1 className="text-3xl sm:text-4xl font-bold tracking-widest uppercase text-center neon-glow hidden sm:block">
                    Self-Help Modules
                </h1>
                <div className="w-20"></div> {/* Empty div to balance the header */}
            </div>

            {/* --- Tab Navigation --- */}
            <div className="w-full flex flex-col sm:flex-row">
                <TabButton 
                    title="Work"
                    icon={<BriefcaseIcon />}
                    isActive={activeTab === 'work'}
                    onClick={() => setActiveTab('work')}
                />
                <TabButton 
                    title="Academic"
                    icon={<BookIcon />}
                    isActive={activeTab === 'academic'}
                    onClick={() => setActiveTab('academic')}
                />
                <TabButton 
                    title="Mental Health"
                    icon={<BrainIcon />}
                    isActive={activeTab === 'mentalHealth'}
                    onClick={() => setActiveTab('mentalHealth')}
                />
            </div>

            {/* --- Content Area --- */}
            <div className="w-full min-h-[300px] flex items-center justify-center">
                {isLoading ? (
                    <p className="text-center text-2xl neon-glow">Loading modules...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                        {filteredModules.length > 0 ? (
                            filteredModules.map(module => (
                                <ModuleCard 
                                    key={module.id} 
                                    title={module.title} 
                                    description={module.description}
                                    icon={module.icon}
                                />
                            ))
                        ) : (
                            <p className="text-center text-2xl col-span-2">
                                No modules found for this category.
                            </p>
                        )}
                    </div>
                )}
            </div>
             {/* --- End of Content Area --- */}
        </div>
    );
};

export default SelfHelpModules;
