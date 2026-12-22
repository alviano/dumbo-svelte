<script lang="ts">
  import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from '@sveltestrap/sveltestrap';
  import newUniqueId from 'locally-unique-id-generator';

  interface Props {
    message?: string;
    title?: string;
    /** called when the user closes the dialog */
    onclose?: () => void;
    /** called once the closing animation has ended (used by Utils.alert to unmount the dialog) */
    onclosed?: () => void;
  }

  let {
    message = 'Press OK',
    title = 'Alert',
    onclose = () => {},
    onclosed = () => {},
  }: Props = $props();

  let isOpen = $state(true);
  const close_button_id = newUniqueId();

  function close() {
    isOpen = false;
    onclose();
  }

  function get_focus() {
    document.getElementById(close_button_id)?.focus();
  }
</script>

<Modal {isOpen} toggle={close} on:open={get_focus} on:close={onclosed}>
  <ModalHeader toggle={close}>{title}</ModalHeader>
  <ModalBody>{message}</ModalBody>
  <ModalFooter>
    <Button id={close_button_id} color="primary" on:click={close}>
      Close
    </Button>
  </ModalFooter>
</Modal>
