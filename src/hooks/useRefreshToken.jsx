import axios from '../api/axios';
import useAuth from './useAuth';

const useRefreshToken = () => {
    const { setAuth } = useAuth();

    const refresh = async () => {
        const response = await axios.get('auth/refresh', {
            withCredentials: true
        });
        setAuth(prev => ({
            ...prev,
            roles: response.data.roles,
            accessToken: response.data.accessToken,
            userName: response.data.userName,
            userId: response.data.user_Id,
            jabberId: response.data.jabberId,
            status: response.data.status,
            categories: response?.data?.categories || "",
        }));
        return response.data.accessToken;
    };

    return refresh;
};

export default useRefreshToken;
