Folder ini berisi screenshot bukti uji untuk bagian "Bukti Uji" di README.md.

Isi folder (semuanya sudah dirujuk di README):
  Evidence-1-Deploy-contract.png                              - deploy + owner terinisialisasi
  Evidence-2-Create-valid-data.png                            - addProject oleh owner + baris baru di tabel
  Evidence-3-Read.png                                         - tabel Daftar Proyek (read/query state)
  Evidence-4-Unauthorized-action.png                          - role detection: panel owner tersembunyi
  Evidence-4-Unauthorized-action-cli.png                      - revert "Only owner can call this function"
  Evidence-5-Invalid-input-validation.png                     - validasi input di form
  Evidence-5-Invalid-input-validation-update-project.png      - revert "Project does not exist"
  Evidence-6-Valid-state-transition-add-reviewer-from-owner.png          - owner add reviewer
  Evidence-6-Valid-state-transition-add-reviewer-from-reviewer-approve-project.png - approve + StatusUpdated
  Evidence-6-Valid-state-transition-add-reviewer-from-reviewer-revert-project-validation.png - revert approved project
