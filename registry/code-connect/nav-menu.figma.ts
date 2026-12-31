// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=6609-8580
// source=registry/vois/navigation-menu/navigation-menu.tsx
// component=NavigationMenu
import figma from 'figma'

export default {
  example: figma.code`<NavigationMenu><NavigationMenuList><NavigationMenuItem><NavigationMenuLink href="#">Home</NavigationMenuLink></NavigationMenuItem></NavigationMenuList></NavigationMenu>`,
  imports: ['import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuLink } from "@/components/ui/navigation-menu"'],
  id: 'vois-nav-menu',
}
