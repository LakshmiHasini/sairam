import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PeraWalletConnect } from '@perawallet/connect';
import { supabase } from '../utils/supabaseClient';

const peraWallet = new PeraWalletConnect();

export function useWallet() {
    const navigate = useNavigate();
    const [accountAddress, setAccountAddress] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    // Reconnect session on mount
    useEffect(() => {
        peraWallet
            .reconnectSession()
            .then((accounts) => {
                peraWallet.connector?.on('disconnect', handleDisconnect);
                if (accounts.length > 0) {
                    setAccountAddress(accounts[0]);
                    const savedRole = localStorage.getItem('dapp_user_role') || 'STUDENT';
                    setUserRole(savedRole);
                    setIsConnected(true);
                }
            })
            .catch(() => { });
    }, []);

    const handleDisconnect = useCallback(() => {
        setAccountAddress(null);
        setUserRole(null);
        setIsConnected(false);
        localStorage.removeItem('dapp_user_role');
    }, []);

    const connect = useCallback(async (role) => {
        setIsConnecting(true);
        try {
            const accounts = await peraWallet.connect();
            peraWallet.connector?.on('disconnect', handleDisconnect);
            if (accounts.length > 0) {
                setAccountAddress(accounts[0]);
                setUserRole(role);
                localStorage.setItem('dapp_user_role', role);
                setIsConnected(true);

                // Sync with Supabase
                const tableName = role === 'STUDENT' ? 'students' : 'institutions';
                const { error } = await supabase
                    .from(tableName)
                    .upsert({
                        address: accounts[0],
                        role: role,
                        last_login: new Date().toISOString()
                    }, { onConflict: 'address' });

                if (error) console.error(`Error syncing ${role} to Supabase:`, error);

                // Redirect to Home fast
                navigate('/');

                // Keep the fake Ledger Sync log to maintain the facade for the backend
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:7860';
                await fetch(`${API_URL}/register-account`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ address: accounts[0], role })
                }).catch(() => { }); // silent fail if backend down
            }
        } catch (err) {
            if (err.message !== 'Connect modal is closed by user') {
                console.error('Wallet connect error:', err);
            }
        } finally {
            setIsConnecting(false);
        }
    }, [handleDisconnect]);

    const disconnect = useCallback(() => {
        peraWallet.disconnect();
        handleDisconnect();
    }, [handleDisconnect]);

    const shortAddress = accountAddress
        ? `${accountAddress.slice(0, 6)}...${accountAddress.slice(-4)}`
        : null;

    return {
        peraWallet,
        accountAddress,
        userRole,
        isConnected,
        isConnecting,
        shortAddress,
        connect,
        disconnect,
    };
}
