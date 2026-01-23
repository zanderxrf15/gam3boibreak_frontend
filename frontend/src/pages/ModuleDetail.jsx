import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeftIcon } from '../components/icons.jsx';

const ModuleDetail = ({ db, APP_ID }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [module, setModule] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchModule = async () => {
            if (!db) return;
            
            const docRef = doc(db, "artifacts", APP_ID, "public", "data", "selfHelpModules", id);
            
            try {
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setModule(docSnap.data());
                } else {
                    console.log("No such document!");
                }
            } catch (error) {
                console.error("Error fetching module:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchModule();
    }, [db, id, APP_ID]);

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center text-[#00FFFF] text-2xl neon-glow">Loading article...</div>;
    }

    if (!module) {
        return <div className="min-h-screen flex items-center justify-center text-red-500 text-2xl">Module not found.</div>;
    }

    return (
        <div className="container max-w-4xl mx-auto p-4 md:p-8">
            <div className="bg-black bg-opacity-80 border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] rounded-2xl p-6 md:p-10 text-white backdrop-blur-md">
                
                {/* Header / Back Button */}
                <button 
                    onClick={() => navigate('/modules')}
                    className="mb-6 flex items-center space-x-2 text-gray-400 hover:text-[#00FFFF] transition-colors"
                >
                    <ArrowLeftIcon />
                    <span className="uppercase font-bold tracking-widest">Back to Modules</span>
                </button>

                {/* Category Badge */}
                <span className="inline-block px-3 py-1 mb-4 border border-purple-500 text-purple-400 rounded-full text-xs font-bold uppercase tracking-wider shadow-[0_0_10px_purple]">
                    {module.category}
                </span>

                {/* Title */}
                <h1 className="text-3xl md:text-5xl font-bold mb-8 neon-glow text-[#00FFFF] leading-tight">
                    {module.title}
                </h1>

                {/* Content / Description */}
                <div className="prose prose-invert max-w-none text-lg text-gray-300 leading-relaxed whitespace-pre-wrap">
                    {/* whitespace-pre-wrap so enter/paragraph from Faker is readable */}
                    {module.description}
                </div>

                {/* Footer Metadata */}
                <div className="mt-10 pt-6 border-t border-gray-800 text-sm text-gray-500 flex justify-between">
                    <span>Published: {new Date(module.createdAt).toLocaleDateString()}</span>
                    <span>ID: {id}</span>
                </div>
            </div>
        </div>
    );
};

ModuleDetail.propTypes = {
    db: PropTypes.object,
    APP_ID: PropTypes.string.isRequired,
};

export default ModuleDetail;