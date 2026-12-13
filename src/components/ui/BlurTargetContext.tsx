
import { createContext, useContext } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";
import type { View } from "react-native";

type BlurTargetContextType = {
  activeTarget: RefObject<View | null> | null;
  setActiveTarget: Dispatch<
    SetStateAction<RefObject<View | null> | null>
  >;
};

export const BlurTargetContext =
  createContext<BlurTargetContextType | null>(null);

export function useBlurTarget() {
  const context = useContext(BlurTargetContext);

  if (!context) {
    throw new Error(
      "useBlurTarget must be used inside BlurTargetContext.Provider"
    );
  }

  return context;
}
