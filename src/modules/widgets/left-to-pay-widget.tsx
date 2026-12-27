import { Box, Column, Image, LinearProgressIndicator, Text } from "@expo/ui/jetpack-compose";
import { fillMaxSize, fillMaxWidth, height, openURL, padding, paddingAll } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import type { LeftToPayProps } from "./widget-data";

function LeftToPay(props: LeftToPayProps, environment: WidgetEnvironment) {
  "widget";
  const dark = environment.colorScheme !== "light";
  const card = dark ? "madues_widget_dark" : "madues_widget_light";
  const ink = dark ? "#F2F4F1" : "#17191C";
  const muted = dark ? "#A3A9A4" : "#5E6369";
  const track = dark ? "#2E3134" : "#E3E6E1";
  return (
    <Box modifiers={[fillMaxSize(), openURL("madues://")]}>
      <Image source={{ uri: card }} contentScale="fillBounds" contentDescription={null} modifiers={[fillMaxSize()]} />
      <Column verticalAlignment="center" modifiers={[fillMaxSize(), paddingAll(14)]}>
        <Text color={muted} maxLines={1} style={{ fontSize: 12 }}>
          {props.label}
        </Text>
        <Text color={ink} maxLines={1} style={{ fontSize: 32, fontWeight: "600" }}>
          {props.amount}
        </Text>
        <Text color={muted} modifiers={[padding(0, 0, 0, 12)]} style={{ fontSize: 13 }}>
          {props.currency}
        </Text>
        <LinearProgressIndicator
          progress={props.paidShare}
          color={ink}
          trackColor={track}
          modifiers={[fillMaxWidth(), height(6)]}
        />
        <Text color={muted} maxLines={1} modifiers={[padding(0, 6, 0, 0)]} style={{ fontSize: 12 }}>
          {props.paidLine}
        </Text>
      </Column>
    </Box>
  );
}

export const leftToPayWidget = createWidget<LeftToPayProps>("LeftToPay", LeftToPay, {
  label: "Left to pay",
  amount: "–",
  currency: "",
  paidShare: 0,
  paidLine: "",
});
