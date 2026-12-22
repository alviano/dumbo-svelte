<script lang="ts">
  import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from '@sveltestrap/sveltestrap';
  import newUniqueId from 'locally-unique-id-generator';

  interface Props {
    message?: string;
    title?: string;
    onconfirm?: () => void;
    oncancel?: () => void;
    /** called once the closing animation has ended (used by Utils.confirm to unmount the dialog) */
    onclosed?: () => void;
  }

  let {
    message = 'Press OK or Cancel',
    title = 'Confirm',
    onconfirm = () => {},
    oncancel = () => {},
    onclosed = () => {},
  }: Props = $props();

  let isOpen = $state(true);
  const close_button_id = newUniqueId();

  function ok() {
    isOpen = false;
    onconfirm();
  }

  function cancel() {
    isOpen = false;
    oncancel();
  }

  function get_focus() {
    document.getElementById(close_button_id)?.focus();
  }
</script>

<Modal {isOpen} toggle={cancel} on:open={get_focus} on:close={onclosed}>
  <ModalHeader toggle={cancel}>{title}</ModalHeader>
  <ModalBody>{message}</ModalBody>
  <ModalFooter>
    <Button id={close_button_id} color="secondary" on:click={cancel}>Cancel</Button>
    <Button color="primary" on:click={ok}>OK</Button>
  </ModalFooter>
</Modal>
