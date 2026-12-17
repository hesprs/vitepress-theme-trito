import { inBrowser } from 'vitepress';
// oxlint-disable typescript/no-explicit-any
import type { AdditionalConfig, HeadConfig, PageData, SiteData } from './types';
import type { InjectionKey } from 'vue';

export const toggleAppearanceKey: InjectionKey<
	(coords: { clientX: number; clientY: number }) => Promise<void>
> = Symbol('toggleAppearance');

export type {
	AdditionalConfig,
	AdditionalConfigDict,
	AdditionalConfigLoader,
	Awaitable,
	HeadConfig,
	Header,
	LocaleConfig,
	LocaleSpecificConfig,
	MarkdownEnv,
	PageData,
	PageDataPayload,
	SiteData,
	TritoTheme,
} from './types';

export const EXTERNAL_URL_RE = /^(?:[a-z]+:|\/\/)/i;
export const APPEARANCE_KEY = 'vitepress-theme-appearance';

export const VP_SOURCE_KEY = '[VP_SOURCE]';
const UnpackStackView = Symbol('stack-view:unpack');
const HASH_RE = /#.*$/;
const HASH_OR_QUERY_RE = /[?#].*$/;
const INDEX_OR_EXT_RE = /(?:(?<pathPrefix>^|\/)index)?\.(?:md|html)$/;

export const notFoundPageData: PageData = {
	description: 'Not Found',
	filePath: '',
	frontmatter: { layout: 'page' },
	headers: [],
	isNotFound: true,
	lastUpdated: 0,
	relativePath: '404.md',
	title: '404',
};

export function isActive(currentPath: string, matchPath?: string, asRegex = false): boolean {
	if (matchPath === undefined) return false;
	currentPath = normalize(`/${currentPath}`);
	if (asRegex) return new RegExp(matchPath).test(currentPath);
	if (normalize(matchPath) !== currentPath) return false;
	const hashMatch = HASH_RE.exec(matchPath);
	if (hashMatch) return (inBrowser ? location.hash : '') === hashMatch[0];
	return true;
}

export function normalize(path: string): string {
	return decodeURI(path).replace(HASH_OR_QUERY_RE, '').replace(INDEX_OR_EXT_RE, '$1');
}

export function isExternal(path: string): boolean {
	return EXTERNAL_URL_RE.test(path);
}

export function getLocaleForPath(siteData: SiteData | undefined, relativePath: string): string {
	return (
		Object.keys(siteData?.locales || {}).find(
			(key) =>
				key !== 'root' && !isExternal(key) && isActive(relativePath, `^/${key}/`, true),
		) || 'root'
	);
}

/** This merges the locales data to the main data by the route */
export function resolveSiteDataByRoute(siteData: SiteData, relativePath: string): SiteData {
	const localeIndex = getLocaleForPath(siteData, relativePath);
	const { ...localeConfig } = siteData.locales[localeIndex] ?? {};
	Object.assign(localeConfig, { localeIndex });

	const additionalConfigs = resolveAdditionalConfig(siteData, relativePath);

	if (inBrowser && import.meta.env.DEV) {
		(localeConfig as any)[VP_SOURCE_KEY] = `locale config (${localeIndex})`;
		reportConfigLayers(relativePath, [...additionalConfigs, localeConfig, siteData]);
	}

	const topLayer = {
		head: mergeHead(
			siteData.head ?? [],
			localeConfig.head ?? [],
			...additionalConfigs.map((data) => data.head ?? []).reverse(),
		),
	} as SiteData;

	return stackView<SiteData>(topLayer, ...additionalConfigs, localeConfig, siteData);
}

/** Create the page title string based on config. */
export function createTitle(siteData: SiteData, pageData: PageData): string {
	const title = pageData.title || siteData.title;
	const template = pageData.titleTemplate ?? siteData.titleTemplate;

	if (typeof template === 'string' && template.includes(':title'))
		return template.replace(/:title/g, title);

	const templateString = createTitleTemplate(siteData.title, template);

	if (title === templateString.slice(3)) return title;

	return `${title}${templateString}`;
}

function createTitleTemplate(siteTitle: string, template?: string | boolean): string {
	if (template === false) return '';

	if (template === true || template === undefined) return ` | ${siteTitle}`;

	if (siteTitle === template) return '';

	return ` | ${template}`;
}

export function mergeHead(...headArrays: Array<Array<HeadConfig>>): Array<HeadConfig> {
	const merged: Array<HeadConfig> = [];
	const metaKeyMap = new Map<string, number>();

	for (const current of headArrays)
		for (const tag of current) {
			const [type, attrs] = tag;
			const keyAttr = Object.entries(attrs)[0];

			if (type !== 'meta' || !keyAttr) {
				merged.push(tag);
				continue;
			}

			const key = `${keyAttr[0]}=${keyAttr[1]}`;
			const existingIndex = metaKeyMap.get(key);

			if (existingIndex !== undefined)
				merged[existingIndex] = tag; // Replace existing tag
			else {
				metaKeyMap.set(key, merged.length);
				merged.push(tag);
			}
		}

	return merged;
}

// https://github.com/rollup/rollup/blob/fec513270c6ac350072425cc045db367656c623b/src/utils/sanitizeFileName.ts
// oxlint-disable-next-line no-control-regex
const INVALID_CHAR_REGEX = /[\u0000-\u001F"#$&*+,:;<=>?[\]^`{|}\u007F]/g;
const DRIVE_LETTER_REGEX = /^[a-z]:/i;

export function sanitizeFileName(name: string): string {
	const match = DRIVE_LETTER_REGEX.exec(name);
	const driveLetter = match ? match[0] : '';

	return (
		driveLetter +
		name
			.slice(driveLetter.length)
			.replace(INVALID_CHAR_REGEX, '_')
			.replace(/(?<pathPrefix>^|\/)_+(?=[^/]*$)/, '$<pathPrefix>')
	);
}

export function slash(p: string): string {
	return p.replace(/\\/g, '/');
}

const KNOWN_EXTENSIONS = new Set();

export function treatAsHtml(filename: string): boolean {
	if (KNOWN_EXTENSIONS.size === 0) {
		const extraExts =
			(typeof process === 'object' && process.env?.VITE_EXTRA_EXTENSIONS) ||
			import.meta.env.VITE_EXTRA_EXTENSIONS ||
			'';

		// Md, html? are intentionally omitted
		(
			`3g2,3gp,aac,ai,apng,au,avif,bin,bmp,cer,class,conf,crl,css,csv,dll,` +
			`doc,eps,epub,exe,gif,gz,ics,ief,jar,jpe,jpeg,jpg,js,json,jsonld,m4a,` +
			`man,mid,midi,mjs,mov,mp2,mp3,mp4,mpe,mpeg,mpg,mpp,oga,ogg,ogv,ogx,` +
			`opus,otf,p10,p7c,p7m,p7s,pdf,png,ps,qt,roff,rtf,rtx,ser,svg,t,tif,` +
			`tiff,tr,ts,tsv,ttf,txt,vtt,wav,weba,webm,webp,woff,woff2,xhtml,xml,` +
			`yaml,yml,zip${extraExts && typeof extraExts === 'string' ? `,${extraExts}` : ''}`
		)
			.split(',')
			.forEach((ext) => {
				KNOWN_EXTENSIONS.add(ext);
			});
	}

	const ext = filename.split('.').pop();

	return ext === undefined || !KNOWN_EXTENSIONS.has(ext.toLowerCase());
}

// Same as the default of MiniSearch's `tokenize`
const SPACE_OR_PUNCTUATION_RE = /[\n\r\p{Z}\p{P}]+/u;
// Runs of characters from scripts written without spaces between words
const UNSPACED_RUN_RE =
	/[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}]+|[^\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}]+/gu;
const UNSPACED_START_RE = /^[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}]/u;

let segmenter: Intl.Segmenter | undefined;

/**
 * Tokenizer of the local search, mirroring the one vitepress uses when it builds the index. Splits
 * on spaces and punctuation like MiniSearch, then segments runs of Chinese or Japanese characters,
 * which are written without spaces between words. Queries must use the same tokenizer as the index
 * or CJK search stops matching. Browsers without `Intl.Segmenter` fall back to the plain split.
 */
export function tokenizeSearchText(text: string): Array<string> {
	const terms = text.split(SPACE_OR_PUNCTUATION_RE);
	if (typeof Intl.Segmenter !== 'function') return terms;
	const seg = (segmenter ??= new Intl.Segmenter(undefined, { granularity: 'word' }));
	return terms.flatMap((term) => {
		// An empty term has no runs
		const runs = term.match(UNSPACED_RUN_RE);
		if (!runs) return term;
		return runs.flatMap((run) =>
			UNSPACED_START_RE.test(run)
				? Array.from(seg.segment(run), (part) => part.segment)
				: run,
		);
	});
}

// https://github.com/sindresorhus/escape-string-regexp/blob/ba9a4473850cb367936417e97f1f2191b7cc67dd/index.js
export function escapeRegExp(str: string) {
	return str.replace(/[|\\{}()[\]^$+*?.]/g, String.raw`\$&`).replace(/-/g, String.raw`\x2d`);
}

/** @internal */
export function escapeHtml(str: string): string {
	return str
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/&(?![\w#]+;)/g, '&amp;');
}

function resolveAdditionalConfig(
	{ additionalConfig }: SiteData,
	path: string,
): Array<AdditionalConfig> {
	if (additionalConfig === undefined) return [];
	if (typeof additionalConfig === 'function') return additionalConfig(path) ?? [];

	const configs: Array<AdditionalConfig> = [];
	const segments = path.split('/').slice(0, -1); // Remove file name

	while (segments.length) {
		const key = `/${segments.join('/')}/`;
		configs.push(additionalConfig[key]);
		segments.pop();
	}

	configs.push(additionalConfig['/']);
	return configs.filter((config) => config !== undefined);
}

// This helps users to understand which configuration files are active
function reportConfigLayers(path: string, layers: Array<Partial<SiteData>>) {
	const summaryTitle = `Config Layers for ${path}:`;
	const summary = layers.map((c, i, arr) => {
		const n = i + 1;
		if (n === arr.length) return `${n}. .vitepress/config (root)`;
		return `${n}. ${(c as any)?.[VP_SOURCE_KEY] ?? '(Unknown Source)'}`;
	});

	console.debug([summaryTitle, ''.padEnd(summaryTitle.length, '='), ...summary].join('\n'));
}

/**
 * Creates a deep, merged view of multiple objects without mutating originals. Returns a readonly
 * proxy behaving like a merged object of the input objects. Layers are merged in descending
 * precedence, i.e. earlier layer is on top.
 */
export function stackView<T extends ObjectType>(..._layers: Array<Partial<T>>): T {
	const layers = _layers.filter((layer) => isObject(layer));
	if (layers.length <= 1) return _layers[0] as T;

	const allKeys = new Set(layers.flatMap((layer) => Reflect.ownKeys(layer)));
	const allKeysArray = [...allKeys];

	return new Proxy({} as T, {
		// TODO: optimize for performance, this is a hot path
		get(_, prop) {
			if (prop === UnpackStackView) return layers;
			return stackView(
				...layers
					.map((layer) => layer[prop])
					.filter((v): v is NonNullable<T[string | symbol]> => v !== undefined),
			);
		},
		getOwnPropertyDescriptor(_, prop) {
			for (const layer of layers) {
				const descriptor = Object.getOwnPropertyDescriptor(layer, prop);
				if (descriptor) return descriptor;
			}
		},
		has(_, prop) {
			return allKeys.has(prop);
		},
		ownKeys() {
			return allKeysArray;
		},
		set() {
			throw new Error('StackView is read-only and cannot be mutated.');
		},
	});
}

stackView.unpack = <T>(obj: T): Array<T> | undefined => (obj as any)?.[UnpackStackView];

type ObjectType = Record<PropertyKey, any>;
export function isObject(value: unknown): value is ObjectType {
	return Object.prototype.toString.call(value) === '[object Object]';
}

const shellLangs = new Set(['shellscript', 'shell', 'bash', 'sh', 'zsh']);
export function isShell(lang: string) {
	return shellLangs.has(lang);
}

/** Converts a url path to the corresponding js chunk filename. */
export function pathToFile(path: string) {
	let pagePath = path.replace(/\.html$/, '');
	pagePath = decodeURIComponent(pagePath);
	pagePath = pagePath.replace(/\/$/, '/index'); // /foo/ -> /foo/index
	if (import.meta.env.DEV)
		// Always force re-fetch content in dev
		pagePath += `.md?t=${Date.now()}`;
	else // In production, each .md file is built into a .md.js file following
	// The path conversion scheme.
	// /foo/bar.html -> ./foo_bar.md
	if (inBrowser) {
		const base = import.meta.env.BASE_URL;
		pagePath = `${sanitizeFileName(pagePath.slice(base.length).replace(/\//g, '_') || 'index')}.md`;
		// Client production build needs to account for page hash, which is
		// Injected directly in the page's html
		let pageHash = __VP_HASH_MAP__[pagePath.toLowerCase()];
		if (!pageHash) {
			pagePath = pagePath.endsWith('_index.md')
				? `${pagePath.slice(0, -9)}.md`
				: `${pagePath.slice(0, -3)}_index.md`;
			pageHash = __VP_HASH_MAP__[pagePath.toLowerCase()];
		}
		if (!pageHash) return;
		pagePath = `${base}${__ASSETS_DIR__}/${pagePath}.${pageHash}.js`;
	} else
		// SSR build uses much simpler name mapping
		pagePath = `./${sanitizeFileName(pagePath.slice(1).replace(/\//g, '_'))}.md.js`;

	return pagePath;
}
