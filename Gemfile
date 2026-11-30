source "https://rubygems.org"

gem "jekyll", "4.4.1"

group :jekyll_plugins do
  gem "jekyll-seo-tag", "~> 2.8"
  gem "jekyll-sitemap", "~> 1.4"
  gem "jekyll-feed", "~> 0.17"
end

# Necessari con Ruby >= 3.4 (non più inclusi di default)
gem "csv"
gem "base64"
gem "bigdecimal"
gem "logger"

# Windows
platforms :windows, :jruby do
  gem "tzinfo", ">= 1", "< 3"
  gem "tzinfo-data"
end
gem "wdm", "~> 0.1", platforms: [:windows]

# Compressione di HTML e JavaScript durante la compilazione (vedi _plugins/comprimi.rb)
gem "htmlcompressor", "~> 0.4"
gem "jsmin", "~> 1.0"
