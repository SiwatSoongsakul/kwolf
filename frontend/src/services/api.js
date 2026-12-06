const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function handleResponse(response) {
const data = await response.json().catch(() => ({}));
if (!response.ok) {
    throw new Error(data.detail || "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
}
return data;
}

export async function createOrder(formData) {
const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    body: formData,
});
return handleResponse(response);
}

export async function trackOrder(payload) {
const response = await fetch(`${API_BASE_URL}/api/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
});
return handleResponse(response);
}

export async function getOrderReceipt(orderId, trackId = "") {
const url = new URL(`${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}`);
if (trackId) {
    url.searchParams.set("track_id", trackId);
}
const response = await fetch(url.toString());
return handleResponse(response);
}

export async function createInquiry(payload) {
const response = await fetch(`${API_BASE_URL}/api/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
});
return handleResponse(response);
}