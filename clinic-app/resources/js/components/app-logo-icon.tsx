import type { ComponentPropsWithoutRef } from 'react';


export default function AppLogoIcon(props: ComponentPropsWithoutRef<'img'>) {
    return (
        <img {...props} src="/images/cropped-SLU-Logo-32x32.png" alt="SLU Logo" />
    );
}
