import { CodeBlock } from "@/components/docs/code-block"
import { PhotoInputDemo, SignatureDemo } from "@/components/docs/demos/photo-input"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/photo-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/photo-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliPhotoInput } from "@/components/ui/nepali-photo-input"

const [photo, setPhoto] = React.useState<File>()

<Label htmlFor="photo">Photo</Label>
<NepaliPhotoInput
  id="photo"
  width={300}
  height={400}
  minKB={20}
  maxKB={50}
  value={photo}
  onValueChange={setPhoto}
/>`}>
<PhotoInputDemo />
</Example>
<Text>Drag the photo, or use the buttons and the arrow keys. Two fingers zoom on a phone. The person here is drawn. Choose a photo of your own to try it: it stays in your browser.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: <InstallCommand item="nepali-photo-input" />,
        },
        {
          title: "Which size to ask for",
          content: (
            <>
<Text>The sizes on this page are only examples. Each notice or form decides for itself, so copy the pixels and KB from yours.</Text>
<Text>If a notice gives millimetres, it also needs a print resolution: pixels are millimetres ÷ 25.4 × dots per inch. A frame of 35 × 45 mm at 300 dots per inch is 413 × 531 pixels.</Text>
            </>
          ),
        },
        {
          title: "In a form",
          content: (
            <>
<Text>With a <code>name</code>, the finished JPEG is sent like any chosen file. It replaces the original in the file field, so the server only gets the finished one.</Text>
<CodeBlock code={`<form action="/apply" method="post" encType="multipart/form-data">
  <NepaliPhotoInput name="photo" width={300} height={400} maxKB={50} required />
  <button>Send</button>
</form>`} />
<Text>While a photo is outside the limits the form does not submit, and the message says why. Check the pixels and the file size on the server too, as with every upload.</Text>
            </>
          ),
        },
        {
          title: "Staying within the limits",
          content: (
            <>
<Text>The photo is saved at JPEG quality 92. If that file is too large the quality goes down, but not below 40, where blocks start to show. If it is too small the quality goes up to 100. When no quality fits, there is no file, and the message gives the size it came to.</Text>
<Text>Some forms count a KB as 1,024 bytes and others as 1,000. The file fits both, unless the two limits are too close together for that.</Text>
            </>
          ),
        },
        {
          title: "Which photos it opens",
          content: (
            <>
<Text>Every kind the browser can open, such as JPEG, PNG and WebP. Sideways photos are turned upright, and transparent parts become white. Large photos are first reduced to 4 million pixels, which old phones can handle.</Text>
<Text>Most browsers can not open HEIC, the format of iPhone photos. The message then asks for a JPEG. A damaged file and a file that is no photo have their own messages.</Text>
            </>
          ),
        },
        {
          title: "A signature",
          content: (
            <>
<Text>The same component with another shape, for a photo or scan of a signature on paper.</Text>
<Example code={`<Label htmlFor="signature">Signature</Label>
<NepaliPhotoInput
  id="signature"
  width={300}
  height={100}
  maxKB={20}
/>`}>
<SignatureDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliPhotoInput props" rows={[
            ["width, height", "number", "Pixels of the finished photo. Required. They also give the frame its shape."],
            ["minKB, maxKB", "number", "The smallest and the largest file allowed. Leave out what you have no limit for."],
            ["onValueChange", "(file: File | undefined) => void", "Called with the finished JPEG after every change, and with undefined when there is none within the limits."],
            ["value", "File | null", "Controls the photo. A file of your own is opened like a chosen one. Pass undefined for no photo."],
            ["defaultValue", "File", "A photo to start with, and to go back to when the form is reset."],
            ["name", "string", "Sends the finished JPEG in a form."],
            ["required", "boolean", "Stops a form from submitting without a photo."],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["disabled", "boolean", "Disables the field and the controls."],
            ["id", "string", "Id of the file field, for a label."],
            ["aria-label", "string", "Names the file field if it has no label."],
            ["className", "string", "Classes for the whole input."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<CodeBlock code={`import {
  fitPhoto,
  formatPhotoKB,
  formatPhotoLimits,
  getPhotoArea,
} from "@/lib/nepali-photo"

const photo = { width: 1600, height: 1200 }
const frame = { width: 300, height: 400 }

// The part of the photo that the frame shows
getPhotoArea(photo, frame, { x: 0.5, y: 0.5, zoom: 1 })
// { x: 350, y: 0, width: 900, height: 1200 }

// The best quality within the limits, from a function that makes the file
await fitPhoto((quality) => toJpeg(canvas, quality), { minKB: 20, maxKB: 50 })
// { file, quality: 81, problem: null }

formatPhotoKB(39117)                              // "38.2 KB"
formatPhotoLimits({ minKB: 20, maxKB: 50 }, "ne") // "२० देखि ५० केबी"`} />
            </>
          ),
        },
      ]}
    />
  )
}
