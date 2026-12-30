import { queryOptions } from "@tanstack/react-query";
import { getBrand, getCampaign, getCampaigns } from "./campaigns.functions";
export const brandOptions = (userId: string) =>
  queryOptions({ queryKey: ["brand", userId], queryFn: () => getBrand(), staleTime: 30_000 });
export const campaignsOptions = (userId: string, page = 1) =>
  queryOptions({
    queryKey: ["campaigns", userId, page],
    queryFn: () => getCampaigns({ data: { page } }),
    staleTime: 15_000,
  });
export const campaignOptions = (userId: string, id: string) =>
  queryOptions({
    queryKey: ["campaign", userId, id],
    queryFn: () => getCampaign({ data: { id } }),
    staleTime: 15_000,
  });
