/** PhoneHero — the product in hand: PhoneReveal on the dark plate with the accent glow (see ../PhoneReveal). */
import React from "react";
import { Brand } from "../brand";
import { PhoneReveal, PhoneRevealProps } from "../PhoneReveal";

export const PhoneHero: React.FC<{ brand: Brand } & Omit<PhoneRevealProps, "glow">> = ({ brand, ...rest }) => <PhoneReveal glow={brand.accent} {...rest} />;
