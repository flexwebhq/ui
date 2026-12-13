// The frame shared by the F1 page stories: AuthLayout with the site's brand header, brand panel and help links.
// Pages are demo compositions: their copy comes from the Content toolbar (useCopy), not from props.
import type { ReactNode } from "react";
import { Heading } from "../../atoms/Heading/Heading";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { BrandHeader } from "../../molecules/BrandHeader/BrandHeader";
import { AuthLayout } from "../../templates/AuthLayout/AuthLayout";
import { useCopy, useLocale } from "@/docs/locale";
import type { Brand } from "@/fixtures";

export type AuthScreenProps = { brand: Brand; title: string; description?: ReactNode; children: ReactNode };

export function AuthScreen({ brand, title, description, children }: AuthScreenProps) {
  const locale = useLocale();
  const copy = useCopy({
    es: { about: `Sobre ${brand.name}`, welcome: `Te damos la bienvenida a ${brand.name}`, help: "Ayuda", privacy: "Privacidad" },
    en: { about: `About ${brand.name}`, welcome: `Welcome to ${brand.name}`, help: "Help", privacy: "Privacy" },
  });
  return (
    <AuthLayout
      brand={<BrandHeader name={brand.name} initials={brand.initials} logoUrl={brand.logoUrl} tagline={brand.tagline[locale]} />}
      title={title}
      description={description}
      panelLabel={copy.about}
      panel={
        <>
          <Heading level={2} size="3xl" className="text-on-accent">
            {copy.welcome}
          </Heading>
          <p className="text-lg">{brand.tagline[locale]}</p>
        </>
      }
      footer={
        <>
          <TextLink href="#">{copy.help}</TextLink>
          <TextLink href="#">{copy.privacy}</TextLink>
        </>
      }
    >
      {children}
    </AuthLayout>
  );
}
