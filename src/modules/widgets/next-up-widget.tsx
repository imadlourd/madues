import { Box, Column, Image, Row, Text } from "@expo/ui/jetpack-compose";
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  height,
  openURL,
  padding,
  paddingAll,
  size,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import type { NextUpProps } from "./widget-data";

// what: Android widgets ignore gaps, weights and spaceBetween; spacing is padding and right-aligned text an overlaid box.
function NextUp(props: NextUpProps, environment: WidgetEnvironment) {
  "widget";
  const dark = environment.colorScheme !== "light";
  const card = dark ? "madues_widget_dark" : "madues_widget_light";
  const ink = dark ? "#F2F4F1" : "#17191C";
  const muted = dark ? "#A3A9A4" : "#5E6369";
  const due = dark ? "#F07A64" : "#B23A28";
  const surface = dark ? "#1C1E20" : "#FFFFFF";
  return (
    <Box modifiers={[fillMaxSize(), openURL("madues://")]}>
      <Image source={{ uri: card }} contentScale="fillBounds" contentDescription={null} modifiers={[fillMaxSize()]} />
      <Column verticalAlignment="center" modifiers={[fillMaxSize(), paddingAll(14)]}>
        <Box modifiers={[fillMaxWidth(), height(22)]}>
          <Text color={ink} maxLines={1} style={{ fontSize: 15, fontWeight: "600" }}>
            {props.title}
          </Text>
          <Box contentAlignment="centerEnd" modifiers={[fillMaxSize()]}>
            <Text color={muted} maxLines={1} style={{ fontSize: 12 }}>
              {props.items.length === 0 ? props.empty : props.summary}
            </Text>
          </Box>
        </Box>
        {props.items.map(item => (
          <Box key={item.key} modifiers={[fillMaxWidth(), height(46), padding(0, 8, 0, 0), openURL(item.url)]}>
            <Row verticalAlignment="center" modifiers={[fillMaxSize()]}>
              <Box
                contentAlignment="center"
                modifiers={[size(30, 30), background(item.logo === "" ? item.colour : surface), cornerRadius(8)]}
              >
                {item.logo === "" ? (
                  <Text color="#FFFFFF" style={{ fontSize: 14, fontWeight: "600" }}>
                    {item.letter}
                  </Text>
                ) : (
                  <Image source={{ uri: item.logo }} contentScale="crop" modifiers={[size(30, 30)]} />
                )}
              </Box>
              <Column modifiers={[width(170), padding(10, 0, 0, 0)]}>
                <Text color={ink} maxLines={1} overflow="ellipsis" style={{ fontSize: 14, fontWeight: "500" }}>
                  {item.name}
                </Text>
                <Text color={item.due ? due : muted} maxLines={1} style={{ fontSize: 12 }}>
                  {item.when}
                </Text>
              </Column>
            </Row>
            <Box contentAlignment="centerEnd" modifiers={[fillMaxSize()]}>
              <Text color={ink} maxLines={1} style={{ fontSize: 14, fontWeight: "600" }}>
                {item.amount}
              </Text>
            </Box>
          </Box>
        ))}
      </Column>
    </Box>
  );
}

export const nextUpWidget = createWidget<NextUpProps>("NextUp", NextUp, {
  title: "Next up",
  summary: "",
  empty: "Open maDues to see your payments",
  items: [],
});
