import {
  Button, CloseButton, Container, Dialog, Heading, HStack, Link, Menu,
  Portal, Span, Stack, Text, Tooltip,
} from "@chakra-ui/react"
import { type ReactElement, useState } from "react"
import { FaGithub, FaLinkedinIn } from "react-icons/fa6"
import { LuArrowUpRight, LuChevronDown, LuFileText } from "react-icons/lu"
import { ColorModeButton } from "./components/ui/color-mode"
import { MarkdownPreview } from "./Tools"
import "@fontsource-variable/inter"

function FeaturesTooltip({ children }: { children: ReactElement }) {
  return (
    <Tooltip.Root openDelay={300}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content maxW="64">
            Tools to showcase my development skills
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  )
}

const features = [
  { title: "Markdown Preview", icon: LuFileText, tool: MarkdownPreview },
]

export function App() {
  const [active, setActive] = useState<string | null>(null)

  return (
    <Container id="about" maxW="3xl" fontFamily="Inter Variable, sans-serif">
      <HStack as="nav" aria-label="Main" py="5" borderBottomWidth="1px" gap="4">
        <Link href="#about" mr="auto" fontWeight="bold" fontSize="lg" letterSpacing="tight">
          <Span hideBelow="sm">Aaron Wolmutt</Span>
          <Span hideFrom="sm">AW</Span>
        </Link>
        <Link href="#about" fontSize="sm">About Me</Link>
        <Menu.Root positioning={{ placement: "bottom-end" }}>
          <Menu.Trigger asChild>
            <Button variant="plain" px="0">Features <LuChevronDown /></Button>
          </Menu.Trigger>
          <Menu.Positioner>
            <Menu.Content>
              {features.map(({ title, icon: Icon }) => (
                <Menu.Item key={title} value={title} onSelect={() => setActive(title)} cursor="pointer">
                  <Icon /> {title}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Menu.Root>
        <ColorModeButton />
      </HStack>

      <main>
        <Stack as="section" aria-label="About me" align="start" gap="5" py={{ base: "12", md: "20" }}>
          <Heading as="h1" size={{ base: "4xl", md: "6xl" }} letterSpacing="tighter">
            Hi, I’m <Span color="blue.fg">Aaron.</Span>
          </Heading>
          <Text color="fg.muted" fontSize="lg" maxW="xl" lineHeight="tall">
            I'm a developer from Madison, WI. I design, code, and test
            new tools that add value. In my free time, I enjoy watching sports, gaming, 
            and visiting restaurants/bars with friends. 
          </Text>
          <Button asChild rounded="lg">
            <a href="https://github.com/aaron-wolmutt"><FaGithub /> GitHub <LuArrowUpRight /></a>
          </Button>
          <Button asChild rounded="lg">
            <a href="https://www.linkedin.com/in/aaron-wolmutt/"> <FaLinkedinIn /> LinkedIn <LuArrowUpRight /></a>
          </Button>
        </Stack>

        <Stack as="section" gap="0" pb="12">
          <FeaturesTooltip>
            <Heading as="h2" size="xl" mb="4" alignSelf="start" cursor="help" tabIndex={0}>
              Features
            </Heading>
          </FeaturesTooltip>
          {features.map(({ title, icon: Icon, tool: Tool }) => (
            <Dialog.Root key={title} lazyMount placement="center" scrollBehavior="inside"
              open={active === title} onOpenChange={({ open }) => setActive(open ? title : null)}
              size={Tool === MarkdownPreview ? "xl" : "md"}>
              <Dialog.Trigger asChild>
                <Button variant="ghost" justifyContent="start" h="16" gap="4" fontSize="md"
                  rounded="none" borderTopWidth="1px" borderColor="border">
                  <Icon /> {title} <LuArrowUpRight style={{ marginLeft: "auto" }} />
                </Button>
              </Dialog.Trigger>
              <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner p="4">
                  <Dialog.Content>
                    <Dialog.Header><Dialog.Title>{title}</Dialog.Title></Dialog.Header>
                    <Dialog.CloseTrigger asChild><CloseButton /></Dialog.CloseTrigger>
                    <Dialog.Body pb="6"><Tool /></Dialog.Body>
                  </Dialog.Content>
                </Dialog.Positioner>
              </Portal>
            </Dialog.Root>
          ))}
        </Stack>
      </main>
    </Container>
  )
}
