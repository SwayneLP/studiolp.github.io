#!/bin/bash
# Génère un index JavaScript des fichiers image, sans dépendance externe.
set -euo pipefail
cd "$(dirname "$0")/.."
# Perl est fourni avec macOS et Ubuntu (JSON::PP est un module standard).
perl -MJSON::PP -e '
    use strict; use warnings; use Encode qw(decode);
    my %galleries;
    for my $dir (glob "images/*") {
        next unless -d $dir;
        my ($id) = $dir =~ m{([^/]+)$};
        opendir my $dh, $dir or die $!;
        my @files = sort { lc($a) cmp lc($b) } grep {
            !/^\./ && /\.(jpg|jpeg|png|webp|avif|gif|svg|mp4|webm|mov|m4v)$/i && -f "$dir/$_"
        } readdir $dh;
        closedir $dh;
        # Les quatre placeholders historiques disparaissent dès ajout de vraies images.
        my @real = grep { !/^[1-4]\.svg$/ } @files;
        @files = @real if @real;
        $galleries{decode("UTF-8", $id)} = [map { decode("UTF-8", $_) } @files];
    }
    print "// Fichier généré automatiquement. Ne pas modifier.\nconst GALLERIES = ", JSON::PP->new->ascii->canonical->pretty->encode(\%galleries), ";\n";
' > js/gallery-index.js.tmp
mv js/gallery-index.js.tmp js/gallery-index.js
