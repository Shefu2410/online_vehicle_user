import axios from "axios";
axios.defaults.withCredentials = true;

const checkSession = async () => {
  try {
    const res = await axios.get("http://localhost:8000/session");
    const ud = res.data.userData;
    return { isAuth: ud?.isAuth || false, session: ud?.session || null };
  } catch {
    return { isAuth: false, session: null };
  }
};

export default checkSession;
