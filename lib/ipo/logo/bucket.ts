/** Where the scraper stores company logos. The only image host next.config.ts allows. */
export const LOGO_BUCKET = "https://ipomilega-assests.s3.ap-south-1.amazonaws.com/";

/** The address of the logo without its blank border. A logo kept anywhere else keeps its own address. */
export const trimmedLogoUrl = (url: string | undefined) => url?.replace(`${LOGO_BUCKET}logo/`, "/api/logo/");
