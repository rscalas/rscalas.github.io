# ------------------------------------------------------------
#  Compressione del sito compilato
#  Dopo ogni build comprime i file HTML e JavaScript in _site/
#  (il CSS è già compresso da Sass: vedi "sass: style" in _config.yml).
#  Per disattivarla: in _config.yml imposta  comprimi: false
# ------------------------------------------------------------
require "htmlcompressor"
require "jsmin"
require "json"

module Comprimi
  HTML = HtmlCompressor::Compressor.new(
    remove_comments: true,         # toglie i commenti <!-- -->
    remove_multi_spaces: true,     # spazi e a capo multipli -> uno solo
    remove_intertag_spaces: false, # lascia lo spazio fra i tag (evita parole attaccate)
    compress_js: false,            # gli script inline vengono gestiti qui sotto
    compress_css: false
  )

  JSON_LD = %r{(<script type="application/ld\+json">)(.*?)(</script>)}m

  def self.html(testo)
    out = HTML.compress(testo)
    # dati strutturati Schema.org su una sola riga
    out.gsub(JSON_LD) do
      apertura, json, chiusura = Regexp.last_match.captures
      begin
        apertura + JSON.generate(JSON.parse(json)) + chiusura
      rescue JSON::ParserError
        apertura + json + chiusura
      end
    end
  end

  # JSMin unisce "a + +b" in "a ++b" (errore di sintassi): in quel caso il file resta com'è
  OPERATORI_DOPPI = /\+\s+\+|-\s+-/

  def self.js(testo, file = "")
    if testo.match?(OPERATORI_DOPPI)
      Jekyll.logger.warn "Comprimi:", "#{File.basename(file)} non compresso: contiene \"+ +\" o \"- -\""
      return testo
    end
    JSMin.minify(testo).strip + "\n"
  end
end

Jekyll::Hooks.register :site, :post_write do |site|
  next if site.config["comprimi"] == false

  inizio = Time.now
  prima = dopo = 0
  Dir.glob(File.join(site.dest, "**", "*.{html,js}")).each do |file|
    originale = File.read(file, encoding: "UTF-8")
    compresso = file.end_with?(".js") ? Comprimi.js(originale, file) : Comprimi.html(originale)
    File.write(file, compresso)
    prima += originale.bytesize
    dopo += compresso.bytesize
  rescue StandardError => e
    Jekyll.logger.warn "Comprimi:", "#{file} lasciato invariato (#{e.message})"
  end
  if prima.positive?
    Jekyll.logger.info "Comprimi:", format("HTML e JS da %.1f KB a %.1f KB (-%d%%) in %.2fs",
                                           prima / 1024.0, dopo / 1024.0, 100 - dopo * 100 / prima, Time.now - inizio)
  end
end

# Avviso in compilazione: senza email né form_action il modulo di contatto non compare
Jekyll::Hooks.register :site, :post_read do |site|
  p = site.data["profilo"] || {}
  email = p["email"].to_s.strip
  email = p.dig("contatti", "email").to_s.strip if email.empty?
  azione = p.dig("contatti", "form_action").to_s.strip
  if email.empty? && azione.empty?
    Jekyll.logger.warn "Contatti:", "nessuna email né contatti.form_action in _data/profilo.yml: il modulo di contatto non verrà mostrato"
  end
end
