---
outline: deep
---

# Markdown Extension Examples

This page demonstrates some of the built-in markdown extensions provided by VitePress.

## Tables

| Metrics | Sync Engine | Remotely Save | Nextcloud Sync | Nutstore Sync | Google Drive Sync | Easy Sync | OneDrive Sync |
| --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Version | 3.3.4 | 0.5.25 | 1.0.13 | 1.6.0 | 3.1.1 | 1.6.5 | 2.1.1 |
| Transparent[^1] | ✅ | ⚠️[^9] | ✅ | ⚠️[^13] | ✅ | ✅ | ✅ |
| Startup time[^2] | 27.2 ms[^8] | 251 ms | 20.2 ms | 298 ms | 6.6 ms | 60.8 ms | 17.2ms |
| Plugin size | 158 KB | 4050 KB | 595 KB | 4230 KB | 31.3 KB | 1840 KB | 482 KB |
| Sync hidden files[^3] | ✅ | ⚠️[^10] | ⚠️[^10] | ✅ | ⚠️[^10] | ⚠️[^10] | ✅ |
| Move detection[^4] | ✅ | ❌ | ⚠️[^12] | ❌ | ❌ | ✅ | ✅ |
| Chunked transfer[^5] | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Metadata syncing[^6] | ✅ | ⚠️[^11] | ✅ | ❌ | ❌ | ❌ | ❌ |
| Encryption[^7] | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Conflict resolution | Merge +5 | Merge (PRO) +2 | Merge + latest survives | Merge +3 | None | Merge +3 | Latest survives +2 |

[^1]: Whether the author has made every controllable component that affects the plugins functioning free and open-source.

[^2]: The time by which the plugin delays the cold start of Obsidian App.

[^3]: Can (be configured to) sync arbitrary files in directories with a leading dot, such as the Obsidian config folder `.obsidian/`.

[^4]: Correctly detects file movements instead of delete + download / upload.

[^5]: Downloads / uploads large files in chunks so that the machine doesn't crash when dealing with large files.

[^6]: Preserves modification and creation time across devices.

[^7]: Supports encrypting files before uploading.

[^8]: Measured with a module loaded.

[^9]: Entire sync core is proprietary but source code is available.

[^10]: Only specific files under `.obsidian` can sync.

[^11]: Only works on OneDrive.

[^12]: Remote movements cannot be detected.

[^13]: Nutstore server and the SSO sign-on dependency are not transparent.

## Syntax Highlighting

VitePress provides Syntax Highlighting powered by [Shiki](https://github.com/shikijs/shiki), with additional features like line-highlighting:

**Input**

````md
```js{4}
export default {
  data () {
    return {
      msg: 'Highlighted!'
    }
  }
}
```
````

**Output**

```js{4}
export default {
  data () {
    return {
      msg: 'Highlighted!'
    }
  }
}
```

## Custom Containers

**Input**

```md
::: info This is an info box. :::

::: tip This is a tip. :::

::: warning This is a warning. :::

::: danger This is a dangerous warning. :::

::: details This is a details block. :::
```

**Output**

::: info This is an info box. :::

::: tip This is a tip. :::

::: warning This is a warning. :::

::: danger This is a dangerous warning. :::

::: details This is a details block. :::

## Lists

- 1
  - 1-1
  - 1-2
  - 1.3
- 2
- 3

1. one
2. two
3. three
4. three-one
5. three-two
6. four

## Headings

## Heading 2

## Heading 2

### Heading 3

### Heading 3

### Heading 3

#### Heading 4

#### Heading 4

## More

![preview image of a document page with light and dark theme](https://github.com/hesprs/vitepress-theme-trito/raw/main/assets/preview2.png)

Check out the documentation for the [full list of markdown extensions](https://vitepress.dev/guide/markdown).
