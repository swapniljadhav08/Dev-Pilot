import { apiClient, unwrap } from "./client";

export interface Channel {
  id: string;
  name: string;
  projectId: string;
  description: string;
  createdAt: string;
}

export interface Message {
  id: string;
  channelId: string;
  senderEmail: string;
  content: string;
  createdAt: string;
}

export const collaborationApi = {
  async listChannels(projectId: string): Promise<Channel[]> {
    const res = await apiClient.get(`/collaboration/channels/projects/${projectId}`);
    return unwrap<Channel[]>(res.data) ?? [];
  },
  async createChannel(payload: { name: string; projectId: string; description: string }): Promise<Channel> {
    const res = await apiClient.post("/collaboration/channels", payload);
    return unwrap<Channel>(res.data);
  },
  async listMessages(channelId: string): Promise<Message[]> {
    const res = await apiClient.get(`/collaboration/channels/${channelId}/messages`);
    return unwrap<Message[]>(res.data) ?? [];
  },
  async postMessage(channelId: string, content: string): Promise<Message> {
    const res = await apiClient.post(`/collaboration/channels/${channelId}/messages`, { content });
    return unwrap<Message>(res.data);
  },
};
