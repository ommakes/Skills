// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=3613-6600
// source=registry/vois/alert-dialog/alert-dialog.tsx
// component=AlertDialog
import figma from 'figma'

export default {
  example: figma.code`<AlertDialog><AlertDialogTrigger>Delete</AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Delete this?</AlertDialogTitle></AlertDialogContent></AlertDialog>`,
  imports: ['import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle } from "@/components/ui/alert-dialog"'],
  id: 'vois-confirmation-dialog',
}
