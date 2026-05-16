import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:3000/api/v1",
});

export const createIndex = async (name: string) => {
    const response = await API.post("/index", {
        name,
    });

    return response.data;
};

export const getIndexes = async () => {
    const response = await API.get("/index");

    return response.data;
};