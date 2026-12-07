import { Button, Flex, HStack, Icon, VStack } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { LuCompass, LuFolderPlus, LuSearch } from "react-icons/lu";
import AdvancedCard from "@/components/common/advanced-card";
import HomeWidgetContainer from "@/components/extension/home-widget-container";
import HomeButtonGroup from "@/components/home-button-group";
import { useSharedModals } from "@/contexts/shared-modal";

const LaunchPage = () => {
  const router = useRouter();
  const { openSharedModal } = useSharedModals();
  const layoutRef = useRef<HTMLDivElement>(null);
  const [maxWidgetWidth, setMaxWidgetWidth] = useState<number>(550);

  useEffect(() => {
    const layoutEl = layoutRef.current;
    if (!layoutEl) return;

    const updateMaxWidgetWidth = () => {
      const spacing = 88;
      const minButtonGroupWidth =
        document.getElementById("main-launch-button")?.getBoundingClientRect()
          .width ?? 14.5 * 16;
      const available = layoutEl.clientWidth - minButtonGroupWidth - spacing;
      const safeMax = Math.max(0, available);
      setMaxWidgetWidth(safeMax);
    };

    updateMaxWidgetWidth();
    const observer = new ResizeObserver(updateMaxWidgetWidth);
    observer.observe(layoutEl);
    return () => observer.disconnect();
  }, []);

  return (
    <HStack ref={layoutRef} p={7} pt={2} align="stretch" h="100%" spacing={6}>
      <VStack align="start" justify="space-between" flex="1" minW={0} spacing={4}>
        <HomeWidgetContainer maxWidth={maxWidgetWidth} />

        <AdvancedCard
          level="back"
          px={2.5}
          py={1.5}
          borderRadius="var(--md-sys-shape-corner-full)"
        >
          <HStack spacing={1.5}>
            <Button
              size="xs"
              variant="subtle"
              borderRadius="var(--md-sys-shape-corner-full)"
              px={3}
              h="30px"
              leftIcon={<Icon as={LuFolderPlus} />}
              onClick={() => router.push("/instances/add-import")}
            >
              新建实例
            </Button>
            <Button
              size="xs"
              variant="subtle"
              borderRadius="var(--md-sys-shape-corner-full)"
              px={3}
              h="30px"
              leftIcon={<Icon as={LuCompass} />}
              onClick={() => router.push("/discover")}
            >
              发现资源
            </Button>
            <Button
              size="xs"
              variant="subtle"
              borderRadius="var(--md-sys-shape-corner-full)"
              px={3}
              h="30px"
              leftIcon={<Icon as={LuSearch} />}
              onClick={() => openSharedModal("spotlight-search")}
            >
              快捷搜索
            </Button>
          </HStack>
        </AdvancedCard>
      </VStack>

      <Flex justify="flex-end" align="flex-end" minW="14.5rem">
        <HomeButtonGroup />
      </Flex>
    </HStack>
  );
};

export default LaunchPage;
