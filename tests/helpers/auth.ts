import { api } from "./testApp";

export const registerAndLogin = async (email = `user-${Date.now()}@example.com`) => {
  const response = await api.post("/register").send({
    name: "Test User",
    email,
    password: "password123"
  });

  return {
    token: response.body.token as string,
    user: response.body.user
  };
};
