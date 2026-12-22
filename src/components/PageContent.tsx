"use client";

/**
 * Keeps the page from being a direct child of <main>. When the code of a page arrives just as React
 * is taking over the HTML, React loses its place inside a plain element and draws the whole page
 * again (error 418). Inside a component it picks up where it was.
 */
const PageContent = ({ children }: { children: React.ReactNode }) => children;

export default PageContent;
