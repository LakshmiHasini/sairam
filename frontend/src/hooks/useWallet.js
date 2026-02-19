import { useState, useEffect, useCallback } from 'react';
import { PeraWalletConnect } from '@perawallet/connect';

const peraWallet = new PeraWalletConnect();

export function useWallet() {
    const [accountAddress, setAccountAddress] = useState(null);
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
                    setIsConnected(true);
                }
            })
            .catch(() => { });
    }, []);

    const handleDisconnect = useCallback(() => {
        setAccountAddress(null);
        setIsConnected(false);
    }, []);

    const connect = useCallback(async () => {
        setIsConnecting(true);
        try {
            const accounts = await peraWallet.connect();
            peraWallet.connector?.on('disconnect', handleDisconnect);
            if (accounts.length > 0) {
                setAccountAddress(accounts[0]);
                setIsConnected(true);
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
        setAccountAddress(null);
        setIsConnected(false);
    }, []);

    const shortAddress = accountAddress
        ? `${accountAddress.slice(0, 6)}...${accountAddress.slice(-4)}`
        : null;

    return {
        peraWallet,
        accountAddress,
        isConnected,
        isConnecting,
        shortAddress,
        connect,
        disconnect,
    };
}
