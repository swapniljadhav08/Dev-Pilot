import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { collaborationApi, type Channel, type Message } from "@/lib/api/collaboration";

export const collabKeys = {
  channels: (projectId: string) => ["collaboration", "channels", projectId] as const,
  messages: (channelId: string) => ["collaboration", "messages", channelId] as const,
};

export function useChannels(projectId: string) {
  return useQuery({
    queryKey: collabKeys.channels(projectId),
    queryFn: () => collaborationApi.listChannels(projectId),
    enabled: Boolean(projectId),
  });
}

export function useMessages(channelId: string) {
  return useQuery({
    queryKey: collabKeys.messages(channelId),
    queryFn: () => collaborationApi.listMessages(channelId),
    enabled: Boolean(channelId),
  });
}

export function useCreateChannel(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; description: string }) =>
      collaborationApi.createChannel({ ...payload, projectId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: collabKeys.channels(projectId) });
    },
  });
}

export function usePostMessage(channelId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => collaborationApi.postMessage(channelId, content),
    onSuccess: (msg) => {
      qc.setQueryData(collabKeys.messages(channelId), (prev: Message[] | undefined) => {
        if (!prev) return [msg];
        if (prev.find((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    },
  });
}
