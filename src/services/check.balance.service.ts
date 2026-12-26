import api from "./api.service";

export const getBalance = async () => {
    const { data } = await api.get('/topup/balance/checked');
    return data.data;
}