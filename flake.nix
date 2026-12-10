{
  description = "karasu-bot development environment";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
      ];
      forEachSystem = nixpkgs.lib.genAttrs systems;
    in
    {
      devShells = forEachSystem (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        {
          default = pkgs.mkShell {
            packages = with pkgs; [
              nodejs_24
              pnpm
              docker
              docker-compose
              rootlesskit
              slirp4netns
              fuse-overlayfs
            ];

            shellHook = ''
              export D1_DRIVER=http
              export DOCKER_HOST="unix://''${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/docker.sock"

              if [[ $- == *i* ]] && [ -z "''${DIRENV_DIR:-}" ]; then
                "$PWD/scripts/d1-local" register $$
              fi
            '';
          };
        }
      );
    };
}
