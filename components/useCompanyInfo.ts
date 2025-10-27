import { useState, useEffect } from 'react';
import { apiGet } from '@/constants/api';

export interface CompanyInfo {
    name: string;
    logo?: string;
    tagline?: string;
    address?: string;
    phone?: string;
    email?: string;
    website?: string;
}

export function useCompanyInfo() {
    const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCompanyInfo = async () => {
            try {
                const info = await apiGet('/site-info', {});
                setCompanyInfo(info);
            } catch (error) {
                console.warn('Failed to fetch company info:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCompanyInfo();
    }, []);

    return { companyInfo, loading };
}
