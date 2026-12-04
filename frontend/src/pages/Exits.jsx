import NavBar from "../components/NavBar";
import Header from "../components/Header"
import ExitSubmit from "../components/ExitSubmit"
import { useState, useContext } from 'react'
import ExitSearch from "../components/ExitSearch";
import { AuthContext } from "../context/AuthContext";


const T = {
    tabBar:      { background: "#2C2C2E", borderRadius: 12, padding: 4, display: "flex", gap: 4, marginBottom: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
    tabActive:   { background: "linear-gradient(to right, rgb(14, 165, 233), rgb(59, 130, 246))", color: "#FFFFFF" },
    tabInactive: { background: "transparent", color: "rgba(235,235,245,0.55)" },
};

function Exits() {
    const [activeTab, setActiveTab] = useState('search')
    const { user } = useContext(AuthContext)
    const isApproved = user && (user.status === 'user' || user.status === 'admin')
    const isLoggedIn = !!user
   
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-sky-500">
            <Header title="Dropzones & Exits" showBackButton={false} />
           
            <div className="flex-1 p-4 pb-20 max-w-md mx-auto w-full">
                {isLoggedIn && (
                    <div style={T.tabBar}>
                        {["search", "submit"].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                style={{
                                    flex: 1, padding: "10px 0", borderRadius: 9, border: "none",
                                    fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all 0.2s",
                                    ...(activeTab === tab ? T.tabActive : T.tabInactive),
                                }}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>
                )}
                
                {!isLoggedIn ? (
                    <ExitSearch />
                ) : activeTab === 'search' ? (
                    <ExitSearch />
                ) : isApproved ? (
                    <ExitSubmit />
                ) : (
                    <div style={{ background: 'rgba(255,193,7,0.15)', border: '1.5px solid rgba(255,193,7,0.4)', color: '#FFD60A', padding: '20px', borderRadius: 14, textAlign: 'center' }}>
                        <p style={{ fontSize: 16, fontWeight: 600, margin: '0 0 8px 0' }}>Waiting on Admin Approval</p>
                        <p style={{ fontSize: 14, margin: 0, opacity: 0.9 }}>Your account is pending approval. You'll be able to submit locations once an admin approves your account.</p>
                    </div>
                )}
            </div>
           
            <NavBar currentPage="exits"/>
        </div>
    )
}

export default Exits