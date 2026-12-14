import { type ComponentProps } from "solid-js"

export const Mark = (props: { class?: string }) => {
  return (
    <svg
      data-component="logo-mark"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 16 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path data-slot="logo-logo-mark-shadow" d="M12 6.4H6V13.6H12V16H4V4H12V6.4Z" fill="var(--icon-weak-base)" />
      <path data-slot="logo-logo-mark-c" d="M16 4H4V16H16V20H0V0H16V4Z" fill="var(--icon-strong-base)" />
    </svg>
  )
}

export const Splash = (props: Pick<ComponentProps<"svg">, "ref" | "class">) => {
  return (
    <svg
      ref={props.ref}
      data-component="logo-splash"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M60 32H30V68H60V80H20V20H60V32Z" fill="var(--icon-base)" />
      <path d="M80 20H20V80H80V100H0V0H80V20Z" fill="var(--icon-strong-base)" />
    </svg>
  )
}

export const Logo = (props: { class?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96 42"
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <g>
        <path d="M30 30H12V18H30V30Z" fill="var(--icon-weak-base)" />
        <path d="M30 12H12V30H30V36H6V6H30V12Z" fill="var(--icon-base)" />
        <path d="M42 18H36V30H42V18Z" fill="var(--icon-weak-base)" />
        <path d="M42 6H36V36H60V30H42V6Z" fill="var(--icon-strong-base)" />
        <path d="M90 30H72V18H90V30Z" fill="var(--icon-weak-base)" />
        <path d="M90 12H72V30H90V36H66V6H90V12Z" fill="var(--icon-strong-base)" />
      </g>
    </svg>
  )
}
