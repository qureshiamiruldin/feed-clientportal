import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fakeDeps, renderApp } from './render';

describe('auth flow', () => {
  it('redirects / to /login when logged out, logs in, and returns to the page', async () => {
    const { router } = renderApp('/health', fakeDeps({ user: null }));
    await screen.findByRole('heading', { name: 'Log in' });
    expect(router.state.location.pathname).toBe('/login');
    expect(router.state.location.search).toContain('next=%2Fhealth');

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'demo@rulecraft.app');
    await user.type(screen.getByLabelText('Password'), 'Demo1234!');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    await screen.findByRole('heading', { name: 'Feed health' });
    expect(router.state.location.pathname).toBe('/health');
  });

  it('shows validation errors and server errors on login', async () => {
    renderApp('/login', fakeDeps({ user: null }));
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Enter your email')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Email'), 'demo@rulecraft.app');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
  });

  it('signup validates fields and logs the new user in', async () => {
    const { router } = renderApp('/signup', fakeDeps({ user: null }));
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Enter your full name')).toBeInTheDocument();
    expect(screen.getByText('You must accept the Terms')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Work email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Company name'), 'Analytical');
    await user.type(screen.getByLabelText('Password'), 'Secret123');
    await user.type(screen.getByLabelText('Confirm password'), 'Secret123');
    await user.click(screen.getByRole('checkbox', { name: /Terms/ }));
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    await screen.findByRole('heading', { name: 'Overview' });
    expect(router.state.location.pathname).toBe('/');
  });
});

describe('pages', () => {
  it('Overview shows 89.9% clean, 0 errors, 181 warnings and 1,794 errors before', async () => {
    renderApp('/');
    expect(await screen.findByTestId('clean-share')).toHaveTextContent('89.9%');
    expect(screen.getByText(/1,794 products checked/)).toHaveTextContent('0 errors');
    expect(screen.getByText(/181 with warnings/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Before fixes: Errors 1,794/ })).toBeInTheDocument();
    expect(screen.getByText('Metal label')).toBeInTheDocument();
  });

  it('Feed health lists sorted findings, expands samples, and switches tabs', async () => {
    renderApp('/health');
    const user = userEvent.setup();
    expect(await screen.findByText('product_type is empty')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Show sample products for product_type is empty/ }));
    expect(screen.getByText('srgsol0151')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Before fixes' }));
    const rows = await screen.findAllByRole('row');
    expect(within(rows[1]!).getByText('shipping_weight has no unit')).toBeInTheDocument();
    expect(within(rows[1]!).getByText('Error')).toBeInTheDocument();
  });

  it('Products searches, filters and opens the compare sheet for product h', async () => {
    renderApp('/products');
    const user = userEvent.setup();
    expect(await screen.findByText('60 of 60')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'sersolrd0002h');
    expect(screen.getByText('1 of 60')).toBeInTheDocument();
    await user.click(screen.getByRole('row', { name: /Open 0.20ct SI2/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('female')).toBeInTheDocument();
    expect(within(dialog).getAllByText('(changed)', { exact: false }).length).toBeGreaterThanOrEqual(4);
  });

  it('shows an error state with Retry when the repository fails', async () => {
    renderApp('/health', fakeDeps({ user: { id: 'x', name: 'X', email: 'x@x.x', company: 'X' }, overrides: { feedRepository: { getAudit: async () => { throw new Error('boom'); } } } }));
    expect(await screen.findByText('boom')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Retry/ })).toBeInTheDocument();
  });
});

describe('feeds, rules and output', () => {
  it('Feeds lists the workspace feed and opens the add-feed sheet', async () => {
    renderApp('/feeds');
    const user = userEvent.setup();
    expect(await screen.findByRole('heading', { name: 'Google Shopping · UK' })).toBeInTheDocument();
    expect(screen.getByText('1,794')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Add feed/ })[0]!);
    const sheet = await screen.findByRole('dialog');
    expect(within(sheet).getByLabelText('Feed name')).toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Create feed and continue' })).toBeDisabled();
  });

  it('shows "No feed yet" when the workspace has no feeds', async () => {
    renderApp('/', fakeDeps({ user: { id: 'x', name: 'X', email: 'x@x.x', company: 'X' }, overrides: { workspaceRepository: { ...fakeDeps().workspaceRepository, listFeeds: async () => [] } } }));
    expect(await screen.findByText('No feed yet')).toBeInTheDocument();
  });

  it('Rules lists the rules, previews the selected rule and enables Publish after an edit', async () => {
    renderApp('/rules');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Spelling in title/ }));
    expect(await screen.findByText('LD-1001')).toBeInTheDocument();
    expect(screen.getByText(/changes/).textContent).toContain('12 of 1,794');
    const publish = screen.getByRole('button', { name: /Publish/ });
    expect(publish).toBeDisabled();
    await user.type(screen.getByLabelText('Rule name'), '!');
    expect(publish).toBeEnabled();
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
  });

  it('Rules suggests fixes from the audit; adding one puts it in the rules, dismissing hides it', async () => {
    localStorage.clear();
    renderApp('/rules');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('tab', { name: /Suggestions/ }));
    const card = (await screen.findByText('Add "g" to shipping_weight')).closest('[data-testid="suggestion"]') as HTMLElement;
    expect(card.textContent).toContain('fixes 1,609 of 1,609 products');
    expect(screen.getByText('google_product_category is empty')).toBeInTheDocument();
    await user.click(within(card).getByRole('button', { name: /Add to rules/ }));
    expect(await screen.findByText('Unsaved changes')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Rules/ }));
    expect(await screen.findByRole('button', { name: /Unit for shipping_weight/ })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Suggestions/ }));
    expect(await screen.findByText(/No suggestions right now/, {}, { timeout: 3000 })).toBeInTheDocument();
  });

  it('Output shows the latest run, the download button and the feed URL', async () => {
    renderApp('/output');
    expect(await screen.findByRole('button', { name: /Download XML/ })).toBeEnabled();
    expect((screen.getByLabelText(/Feed URL/) as HTMLInputElement).value).toMatch(/\/public\/feeds\/mock$/);
  });
});

describe('CSV upload', () => {
  it('uploads a file and shows the columns, sample and warnings to check', async () => {
    const base = fakeDeps().workspaceRepository;
    const deps = fakeDeps({
      user: { id: 'x', name: 'X', email: 'x@x.x', company: 'X' },
      overrides: {
        workspaceRepository: {
          ...base,
          uploadSource: async () => ({
            source: { id: 'imp', filename: 'export.csv', columns: ['id', 'title'], fileColumns: ['sku', 'title'], rowCount: 2, sizeBytes: 30, createdAt: '2026-12-20T12:00:00Z' },
            sample: [{ id: 'A1', title: 'Bague élégante' }],
            run: null,
            encoding: 'windows-1252',
            delimiter: ';',
            warnings: ['1 row had more values than there are columns (first on line 3); the extra values were ignored.'],
            mapping: { added: [{ column: 'sku', field: 'id' }], missingRequired: ['price'] },
          }),
        },
      },
    });
    renderApp('/feeds', deps);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Upload new file/ }));
    const sheet = await screen.findByRole('dialog');
    await user.upload(within(sheet).getByLabelText('Product file'), new File(['id;title\nA1;x'], 'export.csv', { type: 'text/csv' }));
    await user.click(within(sheet).getByRole('button', { name: 'Upload and run checks' }));
    expect(await within(sheet).findByText('Bague élégante')).toBeInTheDocument();
    expect(within(sheet).getByText(/Read as WINDOWS-1252, separated by semicolons/)).toBeInTheDocument();
    expect(within(sheet).getByText(/1 row had more values/)).toBeInTheDocument();
    expect(within(sheet).getByText('Matched automatically: sku → id.')).toBeInTheDocument();
    expect(within(sheet).getByText('No column found for price.')).toBeInTheDocument();
    expect(within(sheet).getByRole('link', { name: 'Review column mapping' })).toHaveAttribute('href', '/mapping');
  });

  it('Column mapping shows each column with examples, blocks clashes and saves', async () => {
    renderApp('/mapping');
    const user = userEvent.setup();
    expect(await screen.findByRole('heading', { name: 'Column mapping' })).toBeInTheDocument();
    expect(screen.getByText('1450.00 GBP')).toBeInTheDocument();
    const save = screen.getByRole('button', { name: /Save and re-run audit/ });
    expect(save).toBeDisabled();
    await user.selectOptions(screen.getByLabelText('Google field for material'), 'gtin');
    await user.selectOptions(screen.getByLabelText('Google field for gender'), 'gtin');
    expect(screen.getByText(/More than one column is mapped to gtin/)).toBeInTheDocument();
    expect(save).toBeDisabled();
    await user.selectOptions(screen.getByLabelText('Google field for gender'), '');
    expect(save).toBeEnabled();
    await user.click(save);
    await waitFor(() => expect(save).toBeDisabled());
    expect(screen.getByLabelText('Google field for material')).toHaveValue('gtin');
  });

  it('refuses files over 10 MB before uploading', async () => {
    renderApp('/feeds');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Upload new file/ }));
    const sheet = await screen.findByRole('dialog');
    const big = new File(['x'], 'big.csv', { type: 'text/csv' });
    Object.defineProperty(big, 'size', { value: 11 * 1024 * 1024 });
    await user.upload(within(sheet).getByLabelText('Product file'), big);
    expect(within(sheet).getByRole('alert')).toHaveTextContent(/larger than 10 MB/);
    expect(within(sheet).getByRole('button', { name: 'Upload and run checks' })).toBeDisabled();
  });
});
