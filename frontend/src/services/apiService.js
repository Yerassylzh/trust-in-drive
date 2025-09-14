const API_BASE_URL = "http://localhost:5000/api";

class ApiService {
  async predictDirtiness(imageFile) {
    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      const response = await fetch(`${API_BASE_URL}/dirtiness/predict`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Dirtiness prediction failed");
      }

      let ans = await response.json();
      console.log("Dirtiness ", ans);

      return ans;
    } catch (error) {
      console.error("Dirtiness prediction error:", error);
      throw error;
    }
  }

  async predictIntegrity(imageFile) {
    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      const response = await fetch(`${API_BASE_URL}/integrity/predict`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Integrity prediction failed");
      }

      let ans = await response.json();
      console.log("Integrity ", ans);

      return ans;
    } catch (error) {
      console.error("Integrity prediction error:", error);
      throw error;
    }
  }

  async checkHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (!response.ok) {
        throw new Error("Health check failed");
      }
      return await response.json();
    } catch (error) {
      console.error("Health check error:", error);
      throw error;
    }
  }

  async getApiInfo() {
    try {
      const response = await fetch(`${API_BASE_URL}`);
      if (!response.ok) {
        throw new Error("API info request failed");
      }
      return await response.json();
    } catch (error) {
      console.error("API info error:", error);
      throw error;
    }
  }
}

export default new ApiService();
