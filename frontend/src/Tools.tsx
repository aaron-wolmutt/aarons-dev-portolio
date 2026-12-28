import "./tools.css"
import { Box, Grid, Stack, Text, Textarea } from "@chakra-ui/react"
import { lazy, Suspense, useState } from "react"

const Markdown = lazy(() => import("react-markdown"))

export function MarkdownPreview() {
  const [source, setSource] = useState("# Hello, world!\n\nTry editing **this text**.\n\n- Headings\n- Lists\n- `Inline code`")

  return (
    <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="4">
      <Stack>
        <label htmlFor="source">Markdown</label>
        <Textarea id="source" fontFamily="mono" value={source} onChange={e => setSource(e.target.value)}
          minH={{ base: "180px", md: "310px" }} />
      </Stack>
      <Stack minW="0">
        <Text>Preview</Text>
        <Box className="markdown" bg="bg.muted" p="4" rounded="md" flex="1">
          <Suspense fallback="Loading preview…">
            <Markdown skipHtml components={{ img: ({ alt }) => <span>[Image: {alt}]</span> }}>
              {source}
            </Markdown>
          </Suspense>
        </Box>
      </Stack>
    </Grid>
  )
}
