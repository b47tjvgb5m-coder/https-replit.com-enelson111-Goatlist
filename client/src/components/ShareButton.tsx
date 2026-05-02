import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Copy, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ShareButtonProps {
  url: string;
  title: string;
  text?: string;
  variant?: "ghost" | "outline" | "default";
  size?: "sm" | "icon" | "default";
  className?: string;
  showLabel?: boolean;
}

/* ─── Brand SVG Icons ─── */
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.736-8.866L2.2 2.25h6.986l4.27 5.644 4.788-5.644Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
  </svg>
);

const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.72a4.85 4.85 0 01-1.01-.03z" />
  </svg>
);

const SnapchatIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M12.166.006c.796-.002 3.56.219 4.878 3.043.427.917.325 2.459.246 3.645l-.013.196c-.004.056-.008.11-.011.163.132-.036.273-.078.422-.126.403-.131.802-.27 1.235-.251.372.018.715.155.96.388.337.318.449.73.307 1.13-.256.726-1.12 1.003-1.846 1.254l-.147.05c-.043.015-.09.03-.136.047.028.099.066.201.113.315.285.694.793 1.326 1.495 1.88.43.34.947.625 1.588.87.278.105.483.355.523.648.076.555-.243 1.063-.889 1.38a3.88 3.88 0 01-1.19.375c-.183.031-.338.059-.427.114-.07.044-.145.145-.227.257-.206.284-.489.672-1.002.893-.282.12-.587.158-.9.114-.194-.028-.377-.086-.593-.155a4.7 4.7 0 00-.536-.136c-.22-.037-.42-.018-.715.112-.36.158-.765.478-1.271.871-.604.47-1.286 1.003-2.187 1.003-.009 0-.018 0-.027-.001h-.043c-.903 0-1.589-.533-2.196-1.004-.505-.392-.908-.711-1.264-.87-.293-.128-.491-.147-.71-.111-.2.033-.38.086-.534.134-.216.07-.4.128-.596.157-.317.045-.624.006-.907-.114-.517-.22-.801-.61-1.01-.895-.08-.111-.153-.21-.22-.253-.085-.054-.239-.083-.42-.114a3.882 3.882 0 01-1.19-.376c-.643-.316-.963-.823-.887-1.378.04-.292.244-.543.523-.648.642-.246 1.16-.53 1.59-.872.7-.554 1.208-1.185 1.493-1.879.047-.114.085-.216.113-.315l-.134-.047c-.727-.251-1.591-.528-1.847-1.254-.142-.4-.03-.812.306-1.13.245-.233.589-.37.96-.388.43-.02.832.12 1.234.251.15.048.29.09.422.126l-.011-.163c-.079-1.186-.181-2.728.246-3.645C8.607.225 11.37.008 12.166.006z" />
  </svg>
);

const RedditIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

/* ─── Platform config ─── */
interface Platform {
  id: string;
  label: string;
  icon: () => JSX.Element;
  bg: string;
  fg: string;
  getUrl: (url: string, title: string, text: string) => string | null;
  copyFirst?: boolean;
  copyHint?: string;
}

const PLATFORMS: Platform[] = [
  {
    id: "instagram",
    label: "Instagram",
    icon: InstagramIcon,
    bg: "bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400",
    fg: "text-white",
    getUrl: () => null,
    copyFirst: true,
    copyHint: "Caption copied! Paste it in your Instagram post.",
  },
  {
    id: "tiktok",
    label: "TikTok",
    icon: TikTokIcon,
    bg: "bg-black",
    fg: "text-white",
    getUrl: () => null,
    copyFirst: true,
    copyHint: "Caption copied! Paste it in your TikTok caption.",
  },
  {
    id: "twitter",
    label: "X",
    icon: XIcon,
    bg: "bg-black",
    fg: "text-white",
    getUrl: (url, title) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}&via=goatlist`,
  },
  {
    id: "snapchat",
    label: "Snapchat",
    icon: SnapchatIcon,
    bg: "bg-yellow-400",
    fg: "text-black",
    getUrl: (url) =>
      `https://www.snapchat.com/scan?attachmentUrl=${encodeURIComponent(url)}`,
  },
  {
    id: "reddit",
    label: "Reddit",
    icon: RedditIcon,
    bg: "bg-orange-500",
    fg: "text-white",
    getUrl: (url, title) =>
      `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
  },
  {
    id: "facebook",
    label: "Facebook",
    icon: FacebookIcon,
    bg: "bg-blue-600",
    fg: "text-white",
    getUrl: (url) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: WhatsAppIcon,
    bg: "bg-green-500",
    fg: "text-white",
    getUrl: (url, _, text) =>
      `https://api.whatsapp.com/send?text=${encodeURIComponent(`${text}\n${url}`)}`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    icon: LinkedInIcon,
    bg: "bg-blue-700",
    fg: "text-white",
    getUrl: (url) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
];

const PLATFORM_OPEN_URLS: Record<string, string> = {
  instagram: "https://www.instagram.com/",
  tiktok: "https://www.tiktok.com/",
};

/* ─── Component ─── */
export function ShareButton({
  url,
  title,
  text,
  variant = "ghost",
  size = "sm",
  className = "",
  showLabel = false,
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const absoluteUrl = url.startsWith("http") ? url : `${window.location.origin}${url}`;
  const shareText = text || title;

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  async function handlePlatform(platform: Platform) {
    const caption = `${shareText}\n\n${absoluteUrl}`;

    if (platform.copyFirst) {
      try {
        await navigator.clipboard.writeText(caption);
      } catch {
        /* fallback — silent */
      }
      toast({ title: "Caption copied!", description: platform.copyHint });
      window.open(PLATFORM_OPEN_URLS[platform.id], "_blank", "noopener,noreferrer");
      setOpen(false);
      return;
    }

    const shareUrl = platform.getUrl(absoluteUrl, title, shareText);
    if (shareUrl) {
      window.open(shareUrl, "_blank", "noopener,noreferrer,width=620,height=500");
    }
    setOpen(false);
  }

  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: shareText, url: absoluteUrl });
        setOpen(false);
      } catch {
        /* user cancelled */
      }
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Link copied!", description: "Share it wherever you like." });
    } catch {
      toast({ title: "Could not copy", description: "Please copy the URL manually.", variant: "destructive" });
    }
  }

  return (
    <div className="relative" ref={popoverRef}>
      <Button
        variant={variant}
        size={size === "icon" ? "icon" : "sm"}
        className={`gap-2 ${className}`}
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen((v) => !v); }}
        data-testid="button-share"
        aria-label="Share"
      >
        <Share2 className="w-4 h-4" />
        {showLabel && <span>Share</span>}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="share-popover"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="absolute bottom-full right-0 mb-2 z-50 w-72 bg-background border border-border rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            data-testid="share-popover"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="text-sm font-semibold">Share to</span>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                data-testid="share-close"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform icon grid */}
            <div className="px-3 py-4 grid grid-cols-4 gap-3">
              {PLATFORMS.map((p) => (
                <motion.button
                  key={p.id}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handlePlatform(p)}
                  className="flex flex-col items-center gap-1.5"
                  data-testid={`share-${p.id}`}
                  aria-label={`Share on ${p.label}`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${p.bg} ${p.fg} shadow-sm`}>
                    <p.icon />
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground leading-none">{p.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Divider */}
            <div className="px-4 pb-3 space-y-1.5 border-t border-border pt-3">
              {/* Copy link */}
              <button
                onClick={handleCopy}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left hover:bg-primary/10 hover:text-primary"
                data-testid="share-copy-link"
              >
                {copied ? <Check className="w-4 h-4 text-green-500 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
                {copied ? "Copied!" : "Copy link"}
              </button>

              {/* Native share — mobile only */}
              {typeof navigator !== "undefined" && "share" in navigator && (
                <button
                  onClick={handleNativeShare}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors text-left hover:bg-muted text-muted-foreground"
                  data-testid="share-native"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  More options
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
