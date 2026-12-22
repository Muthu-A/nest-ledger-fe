import {
  normalizeFamilyWealthApiResponse,
  type FamilyWealth,
} from "../lib/wealth-data";

export type FamilyWealthState =
  | { status: "loading" }
  | { status: "success"; data: FamilyWealth }
  | { status: "error"; error: unknown };

export type LoadedFamilyWealthState = Exclude<
  FamilyWealthState,
  { status: "loading" }
>;

export type FamilyWealthAction =
  | { type: "loading" }
  | { type: "success"; data: FamilyWealth }
  | { type: "error"; error: unknown };

export const initialFamilyWealthState: FamilyWealthState = {
  status: "loading",
};

export function familyWealthReducer(
  _state: FamilyWealthState,
  action: FamilyWealthAction,
): FamilyWealthState {
  switch (action.type) {
    case "loading":
      return { status: "loading" };
    case "success":
      return { status: "success", data: action.data };
    case "error":
      return { status: "error", error: action.error };
  }
}

export async function loadFamilyWealth(
  fetchWealth: () => Promise<unknown>,
): Promise<LoadedFamilyWealthState> {
  try {
    const response = await fetchWealth();
    return {
      status: "success",
      data: normalizeFamilyWealthApiResponse(response),
    };
  } catch (error) {
    return { status: "error", error };
  }
}
